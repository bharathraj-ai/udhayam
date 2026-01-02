"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { MailIcon, PhoneIcon, LocationIcon, MessageIcon } from "@/lib/svg-icons"

export function ContactContent() {
  // Force rebuild for hydration fix
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" })
  const [submitted, setSubmitted] = useState(false)

  const contactInfo = [
    {
      icon: MailIcon,
      title: "Email",
      details: ["contact@udhayam.com", "support@udhayam.com"],
    },
    {
      icon: PhoneIcon,
      title: "Phone",
      details: ["+91 9876543210", "+91 9876543211"],
    },
    {
      icon: LocationIcon,
      title: "Address",
      details: ["Mumbai, Maharashtra", "India"],
    },
    {
      icon: MessageIcon,
      title: "Business Hours",
      details: ["Mon - Fri: 9:00 AM - 6:00 PM", "Sat - Sun: 10:00 AM - 4:00 PM"],
    },
  ]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setFormData({ name: "", email: "", subject: "", message: "" })
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <>
      {/* Hero Section */}
      <section className="py-20 px-4 md:px-8 lg:px-12">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-blue-900/50 via-indigo-900/50 to-purple-900/50 text-white px-6 py-12 shadow-2xl backdrop-blur-sm border border-white/10">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[#c9a227]">Get In Touch</h1>
          <p className="text-lg text-blue-100 max-w-3xl mx-auto">
            Have questions about UDHAYAM? We would love to hear from you. Send us a message and we will respond as soon
            as possible.
          </p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-16 px-4 md:px-8 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {contactInfo.map((info, index) => {
              const Icon = info.icon
              return (
                <Card key={index} className="p-6 text-center backdrop-blur-md bg-[rgba(13,19,33,0.6)] border border-[rgba(201,162,39,0.2)] shadow-lg hover:border-[#c9a227] transition-all duration-300 group">
                  <div className="bg-[#c9a227]/10 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-[#c9a227]/20 transition-colors">
                    <Icon className="w-6 h-6 text-[#c9a227]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#d4c5a9] mb-2">{info.title}</h3>
                  <div className="space-y-1">
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-sm text-muted-foreground group-hover:text-white/80 transition-colors">
                        {detail}
                      </p>
                    ))}
                  </div>
                </Card>
              )
            })}
          </div>

          {/* Contact Form */}
          <div className="max-w-2xl mx-auto">
            <Card className="p-8 backdrop-blur-md bg-[rgba(13,19,33,0.6)] border border-[rgba(201,162,39,0.2)] shadow-xl">
              <h2 className="text-2xl font-bold text-[#c9a227] mb-6 text-center">Send us a Message</h2>

              {submitted && (
                <div className="mb-6 p-4 bg-green-900/20 border border-green-800 rounded-lg">
                  <p className="text-green-400 font-medium text-center">Thank you! Your message has been sent successfully.</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#d4c5a9] mb-2">Full Name</label>
                    <Input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name"
                      required
                      className="w-full bg-black/40 border-[rgba(201,162,39,0.2)] text-white focus:border-[#c9a227] placeholder:text-white/20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#d4c5a9] mb-2">Email Address</label>
                    <Input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      required
                      className="w-full bg-black/40 border-[rgba(201,162,39,0.2)] text-white focus:border-[#c9a227] placeholder:text-white/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#d4c5a9] mb-2">Subject</label>
                  <Input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    required
                    className="w-full bg-black/40 border-[rgba(201,162,39,0.2)] text-white focus:border-[#c9a227] placeholder:text-white/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#d4c5a9] mb-2">Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us more about your inquiry..."
                    required
                    rows={6}
                    className="w-full px-4 py-2 border rounded-lg bg-black/40 border-[rgba(201,162,39,0.2)] text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-[#c9a227] focus:border-[#c9a227]"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-[#c9a227] hover:bg-[#d4af37] text-black font-bold py-2 rounded-lg transition-colors shadow-[0_0_15px_rgba(201,162,39,0.4)]"
                >
                  Send Message
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-16 px-4 md:px-8 lg:px-12 bg-transparent">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-[#c9a227] mb-12 text-center text-glow">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <Card className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.4)] border border-[rgba(201,162,39,0.1)] hover:border-[#c9a227]/50 transition-colors">
              <h3 className="font-semibold text-[#e5d5b7] mb-2">When is UDHAYAM happening?</h3>
              <p className="text-muted-foreground">
                UDHAYAM is scheduled for November 14-16, 2024. Check our events page for detailed schedule.
              </p>
            </Card>
            <Card className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.4)] border border-[rgba(201,162,39,0.1)] hover:border-[#c9a227]/50 transition-colors">
              <h3 className="font-semibold text-[#e5d5b7] mb-2">How do I register for events?</h3>
              <p className="text-muted-foreground">
                Visit our Events page, select your desired events, and complete the registration form. Payment is
                required for certain events.
              </p>
            </Card>
            <Card className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.4)] border border-[rgba(201,162,39,0.1)] hover:border-[#c9a227]/50 transition-colors">
              <h3 className="font-semibold text-[#e5d5b7] mb-2">Is there a registration fee?</h3>
              <p className="text-muted-foreground">
                Some events are free while others have a nominal registration fee. Details are provided on each event
                page.
              </p>
            </Card>
            <Card className="p-6 backdrop-blur-md bg-[rgba(13,19,33,0.4)] border border-[rgba(201,162,39,0.1)] hover:border-[#c9a227]/50 transition-colors">
              <h3 className="font-semibold text-[#e5d5b7] mb-2">Can I participate in multiple events?</h3>
              <p className="text-muted-foreground">
                Yes! You can register for as many events as you wish. Please ensure there are no scheduling conflicts.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </>
  )
}




