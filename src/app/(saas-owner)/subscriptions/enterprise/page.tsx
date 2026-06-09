"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Mail, Shield, Trash2, Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"

const MOCK_SEATS = [
  { id: 1, name: "Ahmed Benali", email: "ahmed@example.com", role: "Super Admin", status: "Active" },
  { id: 2, name: "Sara Houari", email: "sara@example.com", role: "Support Tier 2", status: "Active" },
  { id: 3, name: "Karim Brahimi", email: "karim@example.com", role: "Analytics Viewer", status: "Invited" },
]

export default function EnterpriseSeatsPage() {
  const [seats, setSeats] = useState(MOCK_SEATS)

  return (
    <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto">
      <div className="flex flex-col gap-4">
        <Link 
            href="/subscriptions" 
            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Subscriptions
        </Link>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Enterprise Seats</h1>
            <p className="text-slate-500 mt-2 font-medium">Manage multi-seat access and role assignment for your enterprise partners.</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-6 h-auto rounded-xl shadow-lg shadow-blue-200 flex gap-2">
            <Plus className="w-5 h-5" /> Invite Administrator
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-200">
            <CardTitle className="text-lg font-bold text-slate-800">Assigned Seats</CardTitle>
            <CardDescription>View and manage permissions for individual users.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Access Level</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {seats.map(seat => (
                    <tr key={seat.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                            {seat.name[0]}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-800">{seat.name}</div>
                            <div className="text-xs text-slate-500 font-medium">{seat.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full w-fit">
                          <Shield className="w-3 h-3" /> {seat.role}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                           seat.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                         }`}>
                           {seat.status}
                         </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="border-slate-200 shadow-sm bg-blue-600 text-white border-0">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Seat Summary</CardTitle>
              <CardDescription className="text-blue-100">Enterprise Plan Utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-4xl font-black">3 / 10</span>
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">Seats Used</span>
                </div>
                <div className="w-full bg-blue-800/50 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-white h-full" style={{ width: '30%' }}></div>
                </div>
                <p className="text-xs text-blue-100 font-medium leading-relaxed pt-2">
                  You are using 30% of your current seat allocation. You can add up to 7 more administrators to this enterprise account.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
             <CardHeader>
              <CardTitle className="text-lg font-bold text-slate-800">Quick Invite</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</label>
                <div className="relative">
                   <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                   <input 
                      type="email" 
                      placeholder="colleague@company.com" 
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                   />
                </div>
              </div>
              <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl h-11">
                Send Invitation
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
