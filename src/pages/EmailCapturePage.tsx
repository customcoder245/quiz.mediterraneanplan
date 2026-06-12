import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import EmailCapture from "@/components/quiz/EmailCapture";
import SEO from "@/components/SEO";
import { trackVirtualPageview } from "@/lib/tracking";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const EmailCapturePage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    trackVirtualPageview("/quiz/email");
  }, []);

  const handleSubmit = async (email: string, name: string) => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke("sendlane-subscribe", {
        body: { email },
      });

      if (error || (data && (data as any).error)) {
        throw new Error("Sendlane subscribe failed");
      }

      sessionStorage.setItem("quizEmail", email);
      sessionStorage.setItem("quizName", name);
      navigate("/results");
    } catch (error) {
      console.warn("Sendlane subscribe error", error);
      toast({ description: "Something went wrong. Please try again." });
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Get Your Results – Enter Your Email"
        description="Enter your email to unlock your personalized Mediterranean diet meal plan and weight loss projection."
        path="/email"
      />
      <EmailCapture mode="capture" onSubmit={handleSubmit} />
    </>
  );
};

export default EmailCapturePage;
