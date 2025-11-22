import { Wallet, Smartphone, Key, Backpack, Watch, Heart } from "lucide-react";

const categories = [ // hard coded count for now just to see what it will look like in the future
  { icon: Wallet, label: "Wallets & IDs", count: 127 },
  { icon: Smartphone, label: "Electronics", count: 89 },
  { icon: Key, label: "Keys", count: 156 },
  { icon: Backpack, label: "Bags & Luggage", count: 64 },
  { icon: Watch, label: "Jewelry & Watches", count: 42 },
  { icon: Heart, label: "Personal Items", count: 93 },
];

const CategorySection = () => {
  return (
    <section className="py-16 bg-base-200">
      <div className="container mx-auto px-4">

        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Browse by Category</h2>
          <p className="text-lg text-base-content/60 max-w-2xl mx-auto">
            Find what you're looking for or see where you can help
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <div
                key={category.label}
                className="
                  p-6 bg-base-100 rounded-xl shadow-sm 
                  flex flex-col items-center gap-3 
                  cursor-pointer transition-all 
                  hover:shadow-xl hover:-translate-y-1
                "
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>

                <div className="text-center">
                  <h3 className="font-semibold text-sm mb-1">{category.label}</h3>
                  <p className="text-xs text-base-content/60">{category.count} items</p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default CategorySection;
