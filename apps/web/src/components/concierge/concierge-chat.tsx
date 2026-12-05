'use client';

import { ArrowUp, Compass, MapPin, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type Message = { id: string; role: string; content: string; toolName?: string };
const prompts = [
  'Plan a 10-day South Island honeymoon',
  'We have one week and two children. Where should we go?',
  'Build a relaxed road trip with no more than three hours driving per day',
];

export function ConciergeChat() {
  const params = useSearchParams();
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(params.get('prompt') ?? '');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function send(message: string) {
    if (!message.trim()) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, conversationId }),
      });
      const data = (await response.json()) as {
        conversationId?: string;
        messages?: Message[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? 'Your concierge is taking a moment. Please try again.');
        return;
      }
      setConversationId(data.conversationId);
      setMessages(data.messages ?? []);
      setInput('');
    } catch {
      setError('We could not connect just now. Please try again.');
    } finally {
      setPending(false);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  return (
    <div className="grid overflow-hidden rounded-[1.3rem] border border-white/12 bg-[#1b2d27] shadow-[0_30px_90px_rgba(0,0,0,.18)] lg:grid-cols-[20rem_1fr]">
      <aside className="border-b border-white/12 bg-white/[.035] p-5 lg:min-h-[43rem] lg:border-b-0 lg:border-r lg:p-7">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--travel-color-tussock)] text-[var(--travel-color-ink)]">
            <Compass aria-hidden size={20} />
          </span>
          <div>
            <p className="font-bold">Aotearoa concierge</p>
            <p className="text-xs text-white/45">Planning with you</p>
          </div>
        </div>
        <div className="mt-8 hidden lg:block">
          <p className="eyebrow text-white/35">Try asking</p>
          <div className="mt-4 grid gap-3">
            {prompts.map((prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() => {
                  setInput(prompt);
                  void send(prompt);
                }}
                className="rounded-xl border border-white/12 p-3 text-left text-xs leading-5 text-white/68 transition-colors hover:bg-white/8"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 hidden rounded-xl bg-white/6 p-4 lg:block">
          <p className="text-xs font-bold text-white/75">Thoughtful by design</p>
          <p className="mt-2 text-xs leading-5 text-white/45">
            For current prices or availability, your concierge will guide you to stay search rather
            than guess.
          </p>
        </div>
      </aside>

      <div className="flex min-h-[39rem] flex-col">
        <div className="flex-1 p-5 sm:p-8">
          {messages.length === 0 ? (
            <div>
              <div className="relative h-52 overflow-hidden rounded-2xl sm:h-64">
                <Image
                  src="https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1600&q=82"
                  alt="Mountain road through the South Island"
                  fill
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(8,20,15,.65))]" />
                <p className="absolute bottom-5 left-5 font-[family-name:var(--travel-font-display)] text-3xl font-semibold sm:bottom-7 sm:left-7 sm:text-4xl">
                  Where shall we begin?
                </p>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void send(prompts[0]!)}
                  className="flex min-h-20 items-center gap-3 rounded-xl border border-white/12 p-4 text-left text-sm leading-5 text-white/72 hover:bg-white/6"
                >
                  <Sparkles
                    aria-hidden
                    className="shrink-0 text-[var(--travel-color-tussock)]"
                    size={18}
                  />
                  {prompts[0]}
                </button>
                <button
                  type="button"
                  onClick={() => void send(prompts[1]!)}
                  className="flex min-h-20 items-center gap-3 rounded-xl border border-white/12 p-4 text-left text-sm leading-5 text-white/72 hover:bg-white/6"
                >
                  <MapPin
                    aria-hidden
                    className="shrink-0 text-[var(--travel-color-tussock)]"
                    size={18}
                  />
                  {prompts[1]}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages
                .filter((message) => message.role !== 'tool')
                .map((message) => (
                  <div
                    key={message.id}
                    className={`max-w-[90%] rounded-2xl p-4 text-sm leading-6 sm:max-w-[78%] ${message.role === 'user' ? 'ml-auto rounded-br-sm bg-white text-[var(--travel-color-ink)]' : 'rounded-tl-sm bg-white/7 text-white/82'}`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                ))}
            </div>
          )}
        </div>
        <div className="border-t border-white/12 p-4 sm:p-6">
          <form
            onSubmit={submit}
            className="flex items-end gap-3 rounded-2xl bg-white p-2 pl-4 text-[var(--travel-color-ink)]"
          >
            <label htmlFor="concierge-message" className="sr-only">
              Ask your travel concierge
            </label>
            <textarea
              id="concierge-message"
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Tell me what the perfect trip feels like…"
              required
              className="max-h-32 min-h-11 flex-1 resize-none bg-transparent py-3 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--travel-color-fern)] text-white disabled:opacity-45"
              aria-label="Send message"
            >
              <ArrowUp aria-hidden size={18} />
            </button>
          </form>
          <p className="mt-3 text-center text-[0.68rem] text-white/35">
            {pending
              ? 'Shaping your journey…'
              : 'Travel ideas are a starting point; current stay details appear in search.'}
          </p>
          {error ? (
            <p role="alert" className="mt-2 text-center text-sm text-[#f2b2a7]">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
