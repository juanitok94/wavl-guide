'use client'

import { useState } from 'react'

interface PhoneModalProps {
  onSave: (phone: string) => void
}

export default function PhoneModal({ onSave }: PhoneModalProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) {
      setError('Please enter your phone number.')
      return
    }
    onSave(trimmed)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d1f3c]/70">
      <div className="w-full max-w-sm bg-[#f5f0e8] rounded-t-2xl sm:rounded-sm p-8 border-t-4 border-[#c9a060]">
        <p className="font-serif text-2xl font-bold text-[#0d1f3c] leading-tight">
          Save your passport
        </p>
        <p className="font-serif text-sm text-[#1a3560] mt-2 leading-relaxed">
          Enter your number once. Your stamps will be saved across devices — no app required.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <input
            type="tel"
            value={value}
            onChange={e => { setValue(e.target.value); setError('') }}
            placeholder="(828) 000-0000"
            autoFocus
            className="w-full px-4 py-3 font-mono text-sm bg-white border-2
                       border-[#1a3560]/30 rounded-sm text-[#0d1f3c]
                       placeholder-[#1a3560]/40 focus:outline-none
                       focus:border-[#1a3560]"
          />
          {error && (
            <p className="font-mono text-xs text-[#b5451b] mt-2">{error}</p>
          )}
          <button
            type="submit"
            className="mt-4 w-full py-4 bg-[#0d1f3c] text-[#f5f0e8]
                       font-mono text-sm tracking-widest uppercase rounded-sm
                       shadow-[3px_3px_0_#c9a060] hover:translate-x-[-1px]
                       hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#c9a060]
                       active:translate-x-[1px] active:translate-y-[1px]
                       active:shadow-[1px_1px_0_#c9a060] transition-all"
          >
            Save My Passport
          </button>
          <p className="font-mono text-[10px] text-[#1a3560] opacity-40 mt-4 text-center">
            Your number is only used to save your stamps.
          </p>
        </form>
      </div>
    </div>
  )
}
