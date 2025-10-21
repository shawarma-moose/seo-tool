import { Blocks, Bot, ChartPie, Link, Search, Settings2 } from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Keyword Research",
    description:
      "Discover high-ranking keywords with AI-powered suggestions tailored to your niche.",
  },
  {
    icon: Link,
    title: "Internal Backlinking",
    description:
      "Automatically generate smart internal links to boost authority and keep readers engaged.",
  },
  {
    icon: Bot,
    title: "AI Content Optimization",
    description:
      "Refine your blogs with meta descriptions, SEO titles, and keyword-rich enhancements instantly.",
  },
  {
    icon: Blocks,
    title: "Content Templates",
    description:
      "Use ready-to-go blog, landing page, and product description templates built for SEO.",
  },
  {
    icon: ChartPie,
    title: "SEO Analytics",
    description:
      "Track keyword rankings, backlinks, and content performance with real-time insights.",
  },
  {
    icon: Settings2,
    title: "Customizable Workflows",
    description:
      "Adapt the SEO toolkit to your content strategy with flexible settings and integrations.",
  },
];

const Features = () => {
  return (
    <div id="features" className="w-full py-12 xs:py-20 px-6">
      <h2 className="text-3xl xs:text-4xl sm:text-5xl font-bold tracking-tight text-center">
        All-in-One SEO Toolkit
      </h2>
      <div className="w-full max-w-screen-lg mx-auto mt-10 sm:mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="flex flex-col bg-background border rounded-xl py-6 px-5"
          >
            <div className="mb-3 h-10 w-10 flex items-center justify-center bg-muted rounded-full">
              <feature.icon className="h-6 w-6" />
            </div>
            <span className="text-lg font-semibold">{feature.title}</span>
            <p className="mt-1 text-foreground/80 text-[15px]">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
