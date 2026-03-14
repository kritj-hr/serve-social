import { Calendar, Gift, Ticket, ShoppingBag, Store, History } from "lucide-react";

const menu = [
  { icon: Calendar, label: "Booking", href: "/courts" },
  { icon: Gift, label: "Rewards", href: "/rewards" },
  { icon: Ticket, label: "Coupons", href: "/coupons" },
  { icon: ShoppingBag, label: "Shop", href: "/shop" },
  { icon: Store, label: "Info", href: "#" },
  { icon: History, label: "History", href: "/my-bookings" }
];

export default function MenuGrid() {
  return (
    <div className="grid grid-cols-3 gap-5">
      {menu.map((item, index) => (
        <a
          key={index}
          href={item.href}
          className="flex flex-col items-center justify-center gap-3 rounded-lg bg-card p-6 transition-colors hover:bg-hover"
        >
          <item.icon className="h-8 w-8 text-[#B22222]" />
          <span className="text-sm font-medium text-primary">
            {item.label}
          </span>
        </a>
      ))}
    </div>
  );
}
