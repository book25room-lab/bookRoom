import { collection, getDocs, query, Timestamp, where } from "firebase/firestore";
import { auth, db } from "@shared/firebase/clientApp";
import { isAdminUser } from "@shared/firebase/admin-policy.mjs";
import { addDays, calculateStatistics, kyivMidnight, validDate } from "@shared/components/studio/statistics/model.mjs";

const text = (value: unknown) => typeof value === "string" ? value : "";
const number = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? value : 0;

export async function getSalesStatistics(start: string, end: string) {
  if (!validDate(start) || !validDate(end) || start > end || Number(end.slice(0, 4)) - Number(start.slice(0, 4)) > 10) {
    throw new Error("Оберіть коректний період тривалістю до 10 років");
  }
  const user = auth.currentUser;
  if (!user) throw new Error("Доступ заборонено");
  const token = await user.getIdTokenResult();
  if (!isAdminUser({ uid: user.uid, admin: token.claims.admin })) throw new Error("Доступ заборонено");
  const snapshot = await getDocs(query(collection(db, "orders"),
    where("createdAt", ">=", Timestamp.fromDate(kyivMidnight(start))),
    where("createdAt", "<", Timestamp.fromDate(kyivMidnight(addDays(end, 1)))),
  ));
  const orders = snapshot.docs.map(document => {
    const data = document.data();
    return {
      date: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : "",
      status: text(data.status), total: number(data.total),
      items: (Array.isArray(data.items) ? data.items : []).filter(item => item && typeof item === "object").map(item => ({
        id: text(item.bookId), title: text(item.title), author: text(item.author), quantity: number(item.quantity), price: number(item.price),
      })),
    };
  });
  return calculateStatistics(orders, start, end);
}
