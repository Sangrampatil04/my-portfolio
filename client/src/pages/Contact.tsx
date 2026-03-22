import { memo, useMemo, useCallback } from "react";
import { useSubmitContact } from "@/hooks/use-portfolio";
import { CyberCard } from "@/components/CyberCard";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMessageSchema, type InsertMessage } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, Linkedin, Instagram, Github, Send } from "lucide-react";
import { BeamsBackground } from "@/components/ui/beams-background";

const infoAnim    = { initial: { opacity: 0, x: -50 }, animate: { opacity: 1, x: 0 } };
const formAnim    = { initial: { opacity: 0, x:  50 }, animate: { opacity: 1, x: 0 } };
const formTransit = { delay: 0.2 };

export default memo(function Contact() {
  const mutation = useSubmitContact();

  const form = useForm<InsertMessage>({
    resolver: zodResolver(insertMessageSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  // useCallback: passed to form.handleSubmit — a stable reference prevents
  // react-hook-form from re-registering the submit handler on every render.
  const onSubmit = useCallback(
    (data: InsertMessage) => {
      mutation.mutate(data, { onSuccess: () => form.reset() });
    },
    [mutation, form]
  );

  // useMemo: social link array is constant — stable reference prevents the
  // list from producing new <a> elements on every render.
  const socials = useMemo(
    () => [
      { icon: Linkedin,  href: "https://www.linkedin.com/in/sangram-patil-80b278298",  color: "text-blue-500" },
      { icon: Instagram, href: "https://www.instagram.com/sangram_patil_4847",          color: "text-pink-500" },
      { icon: Github,    href: "https://github.com/Sangrampatil04",                     color: "text-white"    },
    ],
    []
  );

  return (
    <BeamsBackground>
      <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 w-full">
          {/* Info column */}
          <motion.div {...infoAnim} className="flex flex-col justify-center">
            <h1 className="text-5xl md:text-7xl font-display text-white mb-6">
              Get In <span className="text-primary text-glow">Touch</span>
            </h1>
            <p className="text-gray-400 font-mono text-lg mb-12">
              Initiate communication protocol. I am available for freelance projects, collaborations,
              and security consultations.
            </p>

            <div className="space-y-6">
              <a
                href="mailto:sangrampatil4847@gmail.com"
                className="flex items-center gap-4 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 hover:border-primary/50"
              >
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Mail />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-mono">Email Address</p>
                  <p className="text-white font-medium">sangrampatil4847@gmail.com</p>
                </div>
              </a>

              <div className="flex gap-4">
                {socials.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-14 h-14 rounded-lg bg-white/5 border border-white/5 hover:border-white/20 flex items-center justify-center transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/20"
                  >
                    <social.icon className={`w-6 h-6 ${social.color}`} />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Form column */}
          <motion.div {...formAnim} transition={formTransit}>
            <CyberCard title="Message_Transmission" className="border-primary/20">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-400 font-mono">Identity (Name)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="John Doe"
                            {...field}
                            className="bg-black/40 border-white/10 focus:border-primary/50 text-white h-12"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-400 font-mono">Return Address (Email)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="john@example.com"
                            type="email"
                            {...field}
                            className="bg-black/40 border-white/10 focus:border-primary/50 text-white h-12"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-400 font-mono">Payload (Message)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter your message transmission here..."
                            {...field}
                            className="bg-black/40 border-white/10 focus:border-primary/50 text-white min-h-[150px]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                    className="w-full h-14 bg-primary text-black font-bold font-display tracking-widest hover:bg-primary/80 transition-colors"
                  >
                    {mutation.isPending ? (
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-black rounded-full animate-bounce" />
                        <span className="w-2 h-2 bg-black rounded-full animate-bounce delay-100" />
                        <span className="w-2 h-2 bg-black rounded-full animate-bounce delay-200" />
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        TRANSMIT <Send size={18} />
                      </span>
                    )}
                  </Button>
                </form>
              </Form>
            </CyberCard>
          </motion.div>
        </div>
      </div>
    </BeamsBackground>
  );
});
