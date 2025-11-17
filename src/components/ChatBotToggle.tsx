
import { useState } from "react";
import { Bot, MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardContent, 
  CardFooter 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ChatBotToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      role: 'bot', 
      content: 'Bonjour ! Je suis l\'assistant IA de la plateforme PFE. Comment puis-je vous aider ?' 
    }
  ]);
  const [input, setInput] = useState('');

  const addMessage = (role: 'user' | 'bot', content: string) => {
    setMessages(prev => [...prev, { role, content }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    addMessage('user', input);
    
    // Simple auto-response for this demo
    setTimeout(() => {
      addMessage('bot', "Je suis désolé, je suis un assistant de démonstration et je ne peux pas répondre à vos questions pour le moment.");
    }, 1000);
    
    setInput('');
  };

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg p-0"
        variant="default"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <Bot className="h-6 w-6" />
      </Button>

      {isOpen && (
        <Card className="fixed bottom-24 right-6 w-80 h-96 shadow-xl flex flex-col z-50 animate-fade-in">
          <CardHeader className="pb-2 border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <Bot size={18} />
                <span>Assistant PFE</span>
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0 rounded-full" 
                onClick={() => setIsOpen(false)}
              >
                <X size={16} />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto py-4 px-3">
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                      msg.role === 'user' 
                        ? 'bg-primary text-white' 
                        : 'bg-muted'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter className="pt-2 border-t p-3">
            <form onSubmit={handleSubmit} className="flex w-full gap-2">
              <Input 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Tapez votre message..." 
                className="flex-1"
              />
              <Button type="submit" size="sm" className="px-3">
                <MessageSquare size={16} />
              </Button>
            </form>
          </CardFooter>
        </Card>
      )}
    </>
  );
}
