import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion"; 
import { 
  MessageCircle, X, Send, Loader2, FileText, Sun, Trash2 
} from "lucide-react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Card, CardHeader, CardTitle } from "./ui/Card";
import { FAQS, SOLUTIONS } from "../data/site";
import { whatsappLink } from "../lib/contact";
import { isValidPhone, submitLead } from "../lib/lead";
import { isUrdu, t } from '../lib/i18n';

// This file loads only after the language is set, so t() can be used at the top level here.
// `local` messages are shown on screen but never sent to the AI service.
// Lead steps: name -> phone -> service -> chat
const greeting = {
  role: "model",
  local: true,
  text: t("Hello! Welcome to SunSpark Solar Solution. ☀️\n\nI'm your AI assistant. Share your name and phone number and our team will get back to you, or skip ahead and ask me a question.\n\nWhat is your name?")
};

const ERROR_TEXT = {
  rate_limited: t("You're sending messages quickly. Please wait a minute and try again, or message us on WhatsApp."),
  default: t("The AI assistant isn't available right now. Here are answers to common questions. For anything else, message us on WhatsApp or call 0344-2441880.")
};

// The AI runs behind /api/chat, so no API key exists in this file or in the browser
async function askAssistant(history) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history.map(({ role, text }) => ({ role, text })) }),
    signal: AbortSignal.timeout(30000)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data.reply;
}

/** The three unanswered FAQs that share the most words with the visitor's last typed question. */
function closestFaqs(messages) {
  const wordsOf = (text) => text.toLowerCase().match(isUrdu() ? /\p{L}{3,}/gu : /[a-z]{4,}/g) || [];
  const asked = wordsOf([...messages].reverse().find((m) => m.role === "user" && !m.local)?.text || "");
  const score = ({ q, a }) => {
    const [title, body] = [wordsOf(q), wordsOf(a)];
    return asked.reduce((sum, word) => sum + (title.includes(word) ? 2 : body.includes(word) ? 1 : 0), 0);
  };
  return FAQS.map(({ q, a }) => ({ q: t(q), a: t(a) })).filter(({ q }) => !messages.some((m) => m.text === q)).sort((a, b) => score(b) - score(a)).slice(0, 3);
}

/** True while the reader is moving down the page, so the button can step aside on small screens. */
function useScrollingDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 12) return;
      setDown(y > last && y > 200);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return down;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const tucked = useScrollingDown();
  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [leadStep, setLeadStep] = useState("name");
  const [leadData, setLeadData] = useState({ name: "", phone: "", service: "" });
  // Set when the AI cannot answer: the chat then offers the site's own FAQ answers
  const [offline, setOffline] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, leadStep]);

  const say = (text) => setMessages(prev => [...prev, { role: "model", local: true, text }]);

  const sendLead = async (lead) => {
    setLeadData(lead);
    setLeadStep("chat");
    setIsLoading(true);
    try {
      await submitLead({ ...lead, source: "chatbot" });
      say(t("Thank you! Your details are with our team and they will contact you. Meanwhile, what would you like to know?"));
    } catch {
      say(t("I couldn't send your details automatically. Please tap \"Continue on WhatsApp\" below to send them to our team. You can also ask me a question here."));
    } finally {
      setIsLoading(false);
    }
  };

  const skipLead = () => {
    setLeadStep("chat");
    say(t("No problem. What would you like to know?"));
  };

  const handleSend = async (customText) => {
    const userMessage = customText || input.trim();
    if (!userMessage || isLoading) return;

    if (!customText) setInput("");
    const outgoing = { role: "user", text: userMessage, local: leadStep !== "chat" };
    setMessages((prev) => [...prev, outgoing]);

    // 1. LEAD CAPTURE: goes to our own backend (/api/lead), never to the AI service
    if (leadStep === "name") {
      if (userMessage.length < 2) return say(t("Please enter your full name."));
      setLeadData(prev => ({ ...prev, name: userMessage.slice(0, 80) }));
      setLeadStep("phone");
      return say(t("Nice to meet you, {name}! What is your phone number?", { name: userMessage }));
    }

    if (leadStep === "phone") {
      if (!isValidPhone(userMessage)) return say(t("That number looks incomplete. Please enter it in full, such as 0300 1234567."));
      setLeadData(prev => ({ ...prev, phone: userMessage }));
      setLeadStep("service");
      return say(t("What are you interested in? Once you choose, I'll send your details to the SunSpark team."));
    }

    if (leadStep === "service") return sendLead({ ...leadData, service: userMessage });

    // 2. AI REPLY
    setIsLoading(true);
    try {
      const history = [...messages, outgoing].filter((m) => !m.local).slice(-12);
      const reply = await askAssistant(history);
      setMessages(prev => [...prev, { role: "model", text: reply }]);
      setOffline(false);
    } catch (error) {
      setOffline(error.message !== "rate_limited");
      setMessages(prev => [...prev, { role: "model", local: true, text: ERROR_TEXT[error.message] || ERROR_TEXT.default }]);
    } finally {
      setIsLoading(false);
    }
  };

  const answerFaq = ({ q, a }) =>
    setMessages(prev => [...prev, { role: "user", local: true, text: q }, { role: "model", local: true, text: a.replace(t("The calculator above"), t("The calculator on this page")) }]);

  const clearChat = () => {
    if (leadStep === "chat") {
      setMessages([{ role: "model", local: true, text: t("Chat cleared. How can I help you today?") }]);
    } else {
      setMessages([greeting]);
      setLeadStep("name");
    }
  };

  const whatsappHref = whatsappLink(
    [
      t("Hi! I am interested in {name}.", { name: t("SunSpark Solar Solution") }),
      leadData.name && t("My name is {name}.", { name: leadData.name }),
      leadData.phone && t("My phone number is {phone}.", { phone: leadData.phone }),
      leadData.service && t("I need: {name}.", { name: leadData.service })
    ].filter(Boolean).join(" ")
  );

  return (
    <div data-place="chatbot" data-chat={isOpen ? 'open' : 'closed'} className={`fixed bottom-[calc(1.5rem+var(--bar))] end-6 z-[100] font-sans transition-[translate,opacity] duration-300 ${tucked && !isOpen ? 'max-lg:translate-y-24 max-lg:opacity-0 focus-within:translate-y-0! focus-within:opacity-100!' : ''}`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 [@media(max-height:30rem)]:mb-0"
          >
            {/* Main Crystal Card */}
            <Card className="w-[min(400px,calc(100vw-3rem))] h-[min(620px,calc(100dvh-11rem))] [@media(max-height:30rem)]:h-[calc(100dvh-3rem)] flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-surface-container-high overflow-hidden rounded-3xl bg-card gap-0 py-0">
              
              {/* Header: AI Studio Design */}
              <CardHeader className="on-navy p-5 bg-navy-900 text-white rounded-none">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-solar rounded-2xl flex items-center justify-center">
                      <Sun className="w-7 h-7 text-navy-900" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold tracking-tight">SunSpark AI</CardTitle>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-2 h-2 bg-energy rounded-full" />
                        <span className="text-xs text-white/75">{t("AI assistant")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="rounded-full w-8 h-8 opacity-70 hover:opacity-100" onClick={clearChat} aria-label={t("Clear chat")} title={t("Clear chat")}><Trash2 size={16}/></Button>
                    <Button variant="ghost" size="icon" className="rounded-full w-8 h-8 opacity-70 hover:opacity-100" onClick={() => setIsOpen(false)} aria-label={t("Close chat")}><X size={16}/></Button>
                  </div>
                </div>
              </CardHeader>
              
              {/* Message Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-transparent " aria-live="polite" ref={scrollRef}>
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`p-4 rounded-3xl max-w-[85%] text-sm leading-relaxed whitespace-pre-line break-words ${
                      msg.role === "user" 
                        ? "bg-primary text-on-primary rounded-se-none" 
                        : "bg-surface-container text-foreground rounded-ss-none"
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                {leadStep === "service" && (
                  <div className="grid gap-2">
                    {[...SOLUTIONS.map((solution) => t(solution.name)), t("Something else")].map((option) => (
                      <button key={option} type="button" onClick={() => handleSend(option)} className="min-h-11 px-4 py-2 text-start text-sm font-semibold rounded-xl border border-surface-container-highest hover:bg-surface-container transition-colors">
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {leadStep !== "chat" && (
                  <button type="button" onClick={skipLead} className="min-h-11 text-sm font-semibold text-primary underline underline-offset-4">
                    {t('Skip and ask a question')}
                  </button>
                )}

                {leadStep === "chat" && offline && !isLoading && (
                  <div className="grid gap-2">
                    {closestFaqs(messages).map((item) => (
                      <button key={item.q} type="button" onClick={() => answerFaq(item)} className="min-h-11 px-4 py-2 text-start text-sm font-semibold rounded-xl border border-surface-container-highest hover:bg-surface-container transition-colors">
                        {item.q}
                      </button>
                    ))}
                  </div>
                )}

                {/* Choice Buttons */}
                {leadStep === "chat" && !offline && !isLoading && (
                  <div className="grid grid-cols-1 gap-3 pt-2">
                    <Button 
                      variant="outline" 
                      className="justify-start gap-4 h-auto p-4 text-start border-surface-container-high bg-surface-container-low hover:bg-surface-container dark:bg-surface-container-low dark:hover:bg-surface-container rounded-2xl"
                      onClick={() => handleSend(t("I want a custom solar quotation"))}
                    >
                      <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary shrink-0">
                        <FileText size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-sm">{t('Get a Custom Quote')}</div>
                        <div className="text-xs text-on-surface-variant">{t('Tell us what you need')}</div>
                      </div>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="justify-start gap-4 h-auto p-4 text-start border-surface-container-high bg-surface-container-low hover:bg-surface-container dark:bg-surface-container-low dark:hover:bg-surface-container rounded-2xl"
                      onClick={() => handleSend(t("I have some general questions"))}
                    >
                      <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary shrink-0">
                        <MessageCircle size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-sm">{t('General Information')}</div>
                        <div className="text-xs text-on-surface-variant">{t('Ask about products or services')}</div>
                      </div>
                    </Button>
                  </div>
                )}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-surface-container p-3 rounded-2xl">
                      <Loader2 className="animate-spin text-primary" size={16} />
                    </div>
                  </div>
                )}
              </div>

              {/* Input Footer */}
              <div className="p-4 border-t border-surface-container-high">
                <div className="flex gap-2">
                <Input 
                  aria-label={t("Message")}
                  maxLength={1000}
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={leadStep === "chat" ? t("Type a message...") : { name: t("Your name"), phone: t("Your phone number"), service: t("What do you need?") }[leadStep]} 
                  className="rounded-2xl h-12 px-4 bg-surface-container dark:bg-surface-container text-sm"
                />
                <Button 
                  onClick={() => handleSend()} 
                  aria-label={t("Send message")}
                  disabled={isLoading || !input.trim()} 
                  className="h-12 w-12 rounded-2xl bg-solar text-navy-900 shrink-0"
                >
                  <Send size={18} className="rtl:-scale-x-100" />
                </Button>
                </div>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="block text-center text-sm font-semibold text-primary hover:underline mt-3">
                  {t('Continue on WhatsApp')}
                </a>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }} 
        whileTap={{ scale: 0.95 }}
        aria-label={isOpen ? t("Close chat") : t("Open chat")}
        aria-expanded={isOpen}
        className={`${isOpen ? '[@media(max-height:30rem)]:hidden' : ''} ms-auto w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shadow-2xl flex items-center justify-center transition-all duration-500 ${
          isOpen ? "bg-navy-800 text-white" : "bg-solar text-navy-900"
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={32} /> : <MessageCircle size={32} />}
      </motion.button>
    </div>
  );
}