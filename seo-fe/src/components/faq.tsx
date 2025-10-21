import {
  BarChart3,
  Bot,
  Link,
  Search,
  Settings2,
  ShieldCheck,
} from "lucide-react";

const faq = [
  {
    icon: Search,
    question: "How does the SEO tool improve my rankings?",
    answer:
      "Our platform analyzes your content, keywords, and backlinks to provide optimization suggestions that align with search engine ranking factors.",
  },
  {
    icon: Link,
    question: "Can it generate internal backlinks automatically?",
    answer:
      "Yes, the system uses AI and vector embeddings to recommend or insert relevant internal links across your blog posts for better SEO authority.",
  },
  {
    icon: Bot,
    question: "Is AI-generated content SEO-friendly?",
    answer:
      "We focus on creating human-readable, search-optimized drafts with proper keyword usage, headings, and meta descriptions. You can always edit and refine before publishing.",
  },
  {
    icon: BarChart3,
    question: "Do you provide keyword research and analytics?",
    answer:
      "Yes, you’ll get keyword insights, competitor data, and performance tracking to understand how your content is ranking over time.",
  },
  {
    icon: Settings2,
    question: "Can I customize the SEO recommendations?",
    answer:
      "Absolutely. You can adjust settings to match your content strategy, focus keywords, and industry-specific needs.",
  },
  {
    icon: ShieldCheck,
    question: "Is my data secure?",
    answer:
      "Yes, we use encrypted storage and follow industry-standard security practices to ensure your content and analytics data remain private.",
  },
];

const FAQ = () => {
  return (
    <div id="faq" className="flex items-center justify-center px-6">
      <div className="max-w-screen-lg">
        <h2 className="text-3xl xs:text-4xl md:text-5xl !leading-[1.15] font-bold tracking-tight text-center">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 xs:text-lg text-center text-muted-foreground">
          Get answers to common questions about using our SEO toolkit.
        </p>

        <div className="mt-12 grid md:grid-cols-2 bg-background rounded-xl overflow-hidden outline outline-[1px] outline-border outline-offset-[-1px]">
          {faq.map(({ question, answer, icon: Icon }) => (
            <div key={question} className="border p-6 -mt-px -ml-px">
              <div className="h-8 w-8 xs:h-10 xs:w-10 flex items-center justify-center rounded-full bg-accent">
                <Icon className="h-4 w-4 xs:h-6 xs:w-6" />
              </div>
              <div className="mt-3 mb-2 flex items-start gap-2 text-lg xs:text-[1.35rem] font-semibold tracking-tight">
                <span>{question}</span>
              </div>
              <p className="text-sm xs:text-base">{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
