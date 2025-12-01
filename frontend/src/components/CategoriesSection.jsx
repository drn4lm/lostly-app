import { Wallet, Smartphone, Heart, Backpack } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../lib/axios";

const CategorySection = () => {
  const [categoryCounts, setCategoryCounts] = useState({
    "Electronics": 0,
    "Personal Items": 0,
    "Clothing": 0,
    "Miscellaneous": 0
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await api.get('/getAllPosts');
        const posts = res.data || [];
        
        // Count posts by item_category
        const counts = {};
        posts.forEach(post => {
          const category = post.item_category;
          if (category) {
            counts[category] = (counts[category] || 0) + 1;
          }
        });
        
        setCategoryCounts(counts);
      } catch (err) {
        console.error('Failed to fetch category counts', err);
      }
    };

    fetchCounts();
  }, []);

  const categories = [
    { icon: Smartphone, label: "Electronics", count: categoryCounts["Electronics"] || 0 },
    { icon: Heart, label: "Personal Items", count: categoryCounts["Personal Items"] || 0 },
    { icon: Backpack, label: "Clothing", count: categoryCounts["Clothing"] || 0 },
    { icon: Wallet, label: "Miscellaneous", count: categoryCounts["Miscellaneous"] || 0 },
  ];

  return (
    <section className="py-16 bg-base-200">
      <div className="container mx-auto px-4">

        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Browse by Category</h2>
          <p className="text-lg text-base-content/60 max-w-2xl mx-auto">
            Find what you're looking for or see where you can help
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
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
