import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase/admin";
import { hasPermission, UserRole } from "@/lib/rbac/roles";
export const runtime = "nodejs";
const TZ_OFFSET = 2 * 60 * 60 * 1000;
const DASHBOARD_CACHE_TTL_MS = 60_000;
const dashboardCache = new Map<
  string,
  { payload: any; fetchedAt: number; retryAfter: number }
>();
const dateValue = (value: any): Date | null => {
  if (!value) return null;
  const result = value?.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(result.getTime()) ? null : result;
};
const moneyValue = (value: unknown) => {
  const n = Number(value || 0);
  return Number.isFinite(n) ? n : 0;
};
const localParts = (date: Date) => {
  const shifted = new Date(date.getTime() + TZ_OFFSET);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
  };
};
const localMidnight = (date: Date) => {
  const x = localParts(date);
  return new Date(Date.UTC(x.year, x.month, x.day) - TZ_OFFSET);
};
const dayKey = (date: Date) => {
  const x = localParts(date);
  return [
    x.year,
    String(x.month + 1).padStart(2, "0"),
    String(x.day).padStart(2, "0"),
  ].join("-");
};
const percentChange = (current: number, previous: number) =>
  previous > 0
    ? Math.round(((current - previous) / previous) * 1000) / 10
    : null;

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // Read directly here so transient Firestore errors are handled by the route's
    // server-error path. fetchUserFromFirestore intentionally returns null for
    // both missing documents and read failures, which can misreport outages as
    // deleted accounts.
    const userDoc = await adminDb
      .collection("users")
      .doc(session.user.id)
      .get();
    if (!userDoc.exists)
      return NextResponse.json(
        { error: "User deleted", code: "USER_DELETED" },
        { status: 401 },
      );
    const user = userDoc.data();
    const role = session.user.role as UserRole;
    if (
      user?.role !== "admin" ||
      role !== "admin" ||
      !hasPermission(role, "canViewOverview")
    )
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const requested = request.nextUrl.searchParams.get("range") || "month";
    const range = ["day", "week", "month", "year"].includes(requested)
      ? requested
      : "month";
    const cached = dashboardCache.get(range);
    const cacheNow = Date.now();
    if (
      cached &&
      (cacheNow - cached.fetchedAt < DASHBOARD_CACHE_TTL_MS ||
        cacheNow < cached.retryAfter)
    ) {
      return NextResponse.json(cached.payload);
    }

    let orderSnap,
      userSnap,
      productSnap,
      categorySnap,
      paymentSnap,
      messageSnap;
    try {
      [
        orderSnap,
        userSnap,
        productSnap,
        categorySnap,
        paymentSnap,
        messageSnap,
      ] = await Promise.all([
        adminDb.collection("orders").get(),
        adminDb.collection("users").get(),
        adminDb.collection("products").get(),
        adminDb.collection("categories").get(),
        adminDb.collection("pawapayPayments").get(),
        adminDb.collection("contactMessages").get(),
      ]);
    } catch (error) {
      if (cached) {
        cached.retryAfter = Date.now() + DASHBOARD_CACHE_TTL_MS;
        console.warn(
          "Serving cached dashboard data after Firestore read failed.",
          error,
        );
        return NextResponse.json(cached.payload);
      }
      throw error;
    }
    const orders = orderSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const users = userSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const products = productSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    const categories = categorySnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    const payments = paymentSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    const messages = messageSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    const now = new Date();
    const todayStart = localMidnight(now);
    const yesterdayStart = new Date(todayStart.getTime() - 86400000);
    const previous30Start = new Date(todayStart.getTime() - 60 * 86400000);
    const current30Start = new Date(todayStart.getTime() - 30 * 86400000);
    const isPaid = (o: any) =>
      String(o.paymentStatus || "").toLowerCase() === "paid";
    const amountOf = (o: any) => moneyValue(o.totalAmount ?? o.total);
    const orderDates = orders.map((order) => ({
      order,
      date: dateValue((order as any).createdAt),
    }));
    const current30Orders = orderDates.filter(
      (x) => x.date && x.date >= current30Start,
    ).length;
    const previous30Orders = orderDates.filter(
      (x) => x.date && x.date >= previous30Start && x.date < current30Start,
    ).length;
    const customers = users.filter((item: any) => item.role !== "admin");
    const customerDates = customers.map((entry: any) =>
      dateValue(entry.createdAt),
    );
    const current30Customers = customerDates.filter(
      (date) => date && date >= current30Start,
    ).length;
    const previous30Customers = customerDates.filter(
      (date) => date && date >= previous30Start && date < current30Start,
    ).length;
    const revenue = orders
      .filter(isPaid)
      .reduce((sum, o) => sum + amountOf(o), 0);
    const todaySales = orderDates
      .filter((x) => x.date && x.date >= todayStart && isPaid(x.order))
      .reduce((sum, x) => sum + amountOf(x.order), 0);
    const yesterdaySales = orderDates
      .filter(
        (x) =>
          x.date &&
          x.date >= yesterdayStart &&
          x.date < todayStart &&
          isPaid(x.order),
      )
      .reduce((sum, x) => sum + amountOf(x.order), 0);
    const pendingOrders = orders.filter(
      (o: any) => String(o.status || "").toLowerCase() === "pending",
    ).length;
    const pendingPayments = orders.filter(
      (o: any) => String(o.paymentStatus || "").toLowerCase() === "pending",
    ).length;
    const completedOrders = orders.filter(
      (o: any) => String(o.status || "").toLowerCase() === "completed",
    ).length;
    const stockProducts = products.filter(
      (x: any) =>
        x.isActive !== false &&
        (x.isUnlimitedStock === true || moneyValue(x.stock) > 0),
    ).length;
    const stockUnits = products.reduce(
      (sum, x: any) =>
        sum +
        (x.isUnlimitedStock === true ? 0 : Math.max(0, moneyValue(x.stock))),
      0,
    );
    const allLowStock = products
      .flatMap((x: any) => {
        if (x.isUnlimitedStock === true || x.isActive === false) return [];
        const stock = moneyValue(x.stock);
        const threshold = moneyValue(
          x.lowStockThreshold || x.minimumOrderQuantity || 5,
        );
        return stock <= threshold
          ? [
              {
                id: String(x.id),
                title: String(x.title || "Unnamed product"),
                stock,
                threshold,
                status: stock <= 0 ? "out" : "low",
              },
            ]
          : [];
      })
      .sort((a: any, b: any) => a.stock - b.stock);
    const lowStock = allLowStock.slice(0, 8);

    let buckets: { key: string; label: string; start: Date; end: Date }[] = [];
    if (range === "day")
      buckets = Array.from({ length: 24 }, (_, hour) => ({
        key: String(hour),
        label: String(hour).padStart(2, "0") + ":00",
        start: new Date(todayStart.getTime() + hour * 3600000),
        end: new Date(todayStart.getTime() + (hour + 1) * 3600000),
      }));
    else if (range === "week" || range === "month") {
      const days = range === "week" ? 7 : 30;
      const first = new Date(todayStart.getTime() - (days - 1) * 86400000);
      buckets = Array.from({ length: days }, (_, i) => {
        const start = new Date(first.getTime() + i * 86400000);
        return {
          key: dayKey(start),
          label: start.toLocaleDateString("en-ZA", {
            timeZone: "Africa/Kigali",
            weekday: range === "week" ? "short" : undefined,
            day: range === "month" ? "numeric" : undefined,
            month: range === "month" ? "short" : undefined,
          }),
          start,
          end: new Date(start.getTime() + 86400000),
        };
      });
    } else {
      const lp = localParts(now);
      buckets = Array.from({ length: 12 }, (_, i) => {
        const monthDate = new Date(Date.UTC(lp.year, i, 1));
        const start = new Date(monthDate.getTime() - TZ_OFFSET);
        const endDate = new Date(Date.UTC(lp.year, i + 1, 1));
        const end = new Date(endDate.getTime() - TZ_OFFSET);
        return {
          key: String(lp.year) + "-" + String(i + 1).padStart(2, "0"),
          label: start.toLocaleDateString("en-ZA", {
            timeZone: "Africa/Kigali",
            month: "short",
          }),
          start,
          end,
        };
      });
    }
    const firstDate = buckets[0].start;
    const finalDate = buckets[buckets.length - 1].end;
    const pickBucket = (date: Date | null) =>
      date && date >= firstDate && date < finalDate
        ? buckets.find((b) => date >= b.start && date < b.end)
        : undefined;
    const sales = buckets.map((b) => ({
      key: b.key,
      label: b.label,
      revenue: 0,
      orders: 0,
      customers: 0,
    }));
    const points = new Map(sales.map((point, i) => [buckets[i].key, point]));
    for (const x of orderDates) {
      if (!isPaid(x.order)) continue;
      const b = pickBucket(x.date);
      if (b) {
        const point = points.get(b.key)!;
        point.revenue += amountOf(x.order);
        point.orders++;
      }
    }
    for (const date of customerDates) {
      const b = pickBucket(date);
      if (b) points.get(b.key)!.customers++;
    }
    const tally = (values: string[]) => {
      const out = new Map<string, number>();
      for (const value of values) {
        const key = value || "unknown";
        out.set(key, (out.get(key) || 0) + 1);
      }
      return Array.from(out, ([name, value]) => ({ name, value }));
    };
    const orderStatuses = tally(
      orders.map((x: any) => String(x.status || "unknown").toLowerCase()),
    );
    const paymentStatuses = tally(
      orders.map((x: any) =>
        String(x.paymentStatus || "unknown").toLowerCase(),
      ),
    );
    const productMap = new Map(products.map((x: any) => [String(x.id), x]));
    const categoryNames = new Map(
      categories.map((x: any) => [
        String(x.id),
        String(x.name || x.title || "Category"),
      ]),
    );
    const productTotals = new Map<
      string,
      { id: string; name: string; quantity: number; revenue: number }
    >();
    const categoryTotals = new Map<string, number>();
    for (const order of orders as any[]) {
      if (!isPaid(order) || !Array.isArray(order.items)) continue;
      for (const item of order.items) {
        const id = String(item.productId || item.id || item.title || "unknown");
        const product: any = productMap.get(id);
        const name = String(
          item.title || item.name || product?.title || "Product",
        );
        const quantity = Math.max(0, moneyValue(item.quantity));
        const amount = moneyValue(item.price) * quantity;
        const entry = productTotals.get(id) || {
          id,
          name,
          quantity: 0,
          revenue: 0,
        };
        entry.quantity += quantity;
        entry.revenue += amount;
        productTotals.set(id, entry);
        const raw = Array.isArray(product?.categories)
          ? product.categories
          : [];
        const category = raw.length
          ? categoryNames.get(String(raw[0])) || String(raw[0])
          : "Uncategorized";
        categoryTotals.set(
          category,
          (categoryTotals.get(category) || 0) + amount,
        );
      }
    }

    const activities: any[] = [];
    const add = (
      id: string,
      type: string,
      title: string,
      detail: string,
      date: Date | null,
      href: string,
    ) => {
      if (date)
        activities.push({
          id,
          type,
          title,
          detail,
          date: date.toISOString(),
          href,
        });
    };
    for (const x of users as any[])
      if (x.role !== "admin")
        add(
          "customer-" + x.id,
          "customer",
          "New customer registered",
          String(x.name || x.displayName || x.email || "Customer"),
          dateValue(x.createdAt),
          "/dashboard/users",
        );
    for (const o of orders as any[]) {
      add(
        "order-" + o.id,
        "order",
        "New order received",
        String(o.customerName || "Customer") + " · " + o.id,
        dateValue(o.createdAt),
        "/dashboard/orders?q=" + encodeURIComponent(o.id),
      );
      if (Array.isArray(o.statusHistory))
        for (const e of o.statusHistory.slice(1))
          add(
            "status-" + o.id + "-" + e.timestamp,
            "status",
            "Order " + String(e.status || "updated"),
            "Order " + o.id,
            dateValue(e.timestamp),
            "/dashboard/orders?q=" + encodeURIComponent(o.id),
          );
    }
    for (const x of payments as any[]) {
      const state = String(x.status || "").toLowerCase();
      if (
        ["paid", "completed", "successful", "duplicate_payment"].includes(state)
      )
        add(
          "payment-" + x.id,
          "payment-success",
          "Payment confirmed",
          "Order " + String(x.orderId || "—"),
          dateValue(x.completedAt || x.updatedAt || x.createdAt),
          "/dashboard/payments",
        );
      else if (["failed", "rejected"].includes(state))
        add(
          "payment-" + x.id,
          "payment-failed",
          "Payment failed",
          "Order " + String(x.orderId || "—"),
          dateValue(x.updatedAt || x.createdAt),
          "/dashboard/payments",
        );
    }
    for (const x of messages as any[])
      add(
        "contact-" + x.id,
        "contact",
        "New contact message",
        String(x.fullName || x.name || x.email || "Customer"),
        dateValue(x.createdAt),
        "/dashboard/contact-messages?q=" +
          encodeURIComponent(String(x.messageId || x.id)),
      );
    for (const x of products as any[]) {
      const created = dateValue(x.createdAt || x.meta?.createdAt);
      const updated = dateValue(x.updatedAt || x.meta?.updatedAt);
      add(
        "product-add-" + x.id,
        "product",
        "Product added",
        String(x.title || "Product"),
        created,
        "/dashboard/products",
      );
      if (created && updated && updated.getTime() - created.getTime() > 60000)
        add(
          "product-edit-" + x.id,
          "product-update",
          "Product updated",
          String(x.title || "Product"),
          updated,
          "/dashboard/products",
        );
    }
    const recentOrders = orderDates
      .filter((x) => x.date)
      .sort((a, b) => b.date!.getTime() - a.date!.getTime())
      .slice(0, 8)
      .map(({ order }: any) => ({
        id: String(order.id),
        customer: String(order.customerName || "Customer"),
        items: Array.isArray(order.items)
          ? order.items
              .slice(0, 2)
              .map((x: any) => x.title || x.name)
              .filter(Boolean)
              .join(", ")
          : "—",
        itemCount: Array.isArray(order.items)
          ? order.items.reduce(
              (n: number, x: any) => n + moneyValue(x.quantity),
              0,
            )
          : 0,
        date: dateValue(order.createdAt)?.toISOString() || null,
        amount: amountOf(order),
        currency: String(order.currency || "RWF"),
        orderStatus: String(order.status || "pending").toLowerCase(),
        paymentStatus: String(order.paymentStatus || "pending").toLowerCase(),
      }));
    activities.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    const payload = {
      generatedAt: now.toISOString(),
      range,
      metrics: {
        totalRevenue: revenue,
        todaySales,
        todaySalesTrend: percentChange(todaySales, yesterdaySales),
        totalOrders: orders.length,
        orders30DaysTrend: percentChange(current30Orders, previous30Orders),
        pendingOrders,
        pendingPayments,
        completedOrders,
        totalCustomers: customers.length,
        customers30DaysTrend: percentChange(
          current30Customers,
          previous30Customers,
        ),
        productsInStock: stockProducts,
        stockUnits,
        lowStockCount: allLowStock.length,
        outOfStockCount: allLowStock.filter((x) => x.status === "out").length,
        newContactMessages: messages.filter(
          (x: any) => String(x.status || "new").toLowerCase() === "new",
        ).length,
      },
      sales,
      orderStatuses,
      paymentStatuses,
      topProducts: Array.from(productTotals.values())
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5),
      revenueByCategory: Array.from(categoryTotals, ([name, value]) => ({
        name,
        value,
      }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6),
      recentOrders,
      activities: activities.slice(0, 10),
      lowStock,
    };
    dashboardCache.set(range, {
      payload,
      fetchedAt: Date.now(),
      retryAfter: 0,
    });
    return NextResponse.json(payload);
  } catch (error) {
    console.error("Admin dashboard data could not be loaded.", error);
    return NextResponse.json(
      { error: "Failed to load dashboard data." },
      { status: 500 },
    );
  }
}
