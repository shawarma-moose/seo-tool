import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, CirclePlay } from "lucide-react";

const Hero = () => {
  return (
    <div className="min-h-[40dvh] flex flex-col items-center py-20 px-6">
      <div className="md:mt-6 flex items-center justify-center">
        <div className="text-center max-w-2xl">
          <Badge className="bg-primary rounded-full py-1 border-none">
            🚀 v1.0.0 is live — Start optimizing today!
          </Badge>
          <h1 className="mt-6 max-w-[22ch] text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-bold !leading-[1.2] tracking-tight">
            AI-Powered SEO Tool for Smarter Rankings
          </h1>
          <p className="mt-6 max-w-[60ch] xs:text-lg">
            Boost your website traffic with automated keyword research, internal
            backlink suggestions, and content optimization. Our AI-driven SEO
            platform helps you rank faster and smarter — without the guesswork.
          </p>
          <div className="mt-12 flex flex-col sm:flex-row items-center sm:justify-center gap-4">
            <Button
              size="lg"
              className="w-full sm:w-auto rounded-full text-base"
            >
              Get Started <ArrowUpRight className="!h-5 !w-5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto rounded-full text-base shadow-none"
            >
              <CirclePlay className="!h-5 !w-5" /> Watch Demo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
