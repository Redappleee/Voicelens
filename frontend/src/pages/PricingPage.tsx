import { Check, Crown, GraduationCap, Sparkles, Zap } from "lucide-react";
import { Button } from "../components/Button";
import { plans } from "../utils/constants";

const planIcons = {
  Free: Sparkles,
  Premium: Crown,
  School: GraduationCap
};

export function PricingPage() {
  return (
    <div className="space-y-8">
      <section className="glass-card overflow-hidden rounded-xl p-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 text-xs font-black uppercase tracking-widest text-primary">
          <Zap className="h-3.5 w-3.5" />
          Subscription
        </span>
        <h1 className="mt-4 text-4xl font-black tracking-normal text-primary md:text-5xl">Elevate your audio experience</h1>
        <p className="mx-auto mt-4 max-w-2xl text-on-surface-variant dark:text-slate-300">Free for trying, Premium for power readers, School for shared learning.</p>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const Icon = planIcons[plan.name as keyof typeof planIcons] ?? Sparkles;
          const featured = plan.name === "Premium";
          return (
            <article key={plan.name} className={`relative rounded-xl border p-6 transition hover:-translate-y-1 ${featured ? "border-primary bg-primary text-white shadow-2xl shadow-primary/20" : "glass-card border-outline-variant"}`}>
              {featured && <span className="absolute right-5 top-5 rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-widest text-primary">Popular</span>}
              <div className={`mb-5 inline-flex rounded-xl p-3 ${featured ? "bg-white/15 text-white" : "bg-primary/10 text-primary"}`}>
                <Icon className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-black">{plan.name}</h2>
              <p className={`mt-3 text-4xl font-black tracking-normal ${featured ? "text-white" : "text-on-surface dark:text-white"}`}>{plan.price}</p>
              <ul className="mt-7 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm font-semibold">
                    <Check className={`h-5 w-5 shrink-0 ${featured ? "text-secondary-container" : "text-secondary"}`} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="mt-8 w-full" variant={featured ? "secondary" : "primary"}>Choose {plan.name}</Button>
            </article>
          );
        })}
      </section>

      <section className="glass-card overflow-hidden rounded-xl">
        <div className="border-b border-outline-variant/30 p-5">
          <h2 className="text-xl font-bold">Feature comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-outline-variant/20 dark:divide-slate-800">
              {[
                ["OCR scan limit", "10/day", "Unlimited", "Unlimited + admin"],
                ["Human voice generation", "Trial", "Included", "Included"],
                ["Library history", "Basic", "Advanced", "Shared cohorts"],
                ["Support", "Community", "Priority", "Dedicated onboarding"]
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={cell} className={`p-4 ${index === 0 ? "font-black" : "text-on-surface-variant dark:text-slate-300"}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
