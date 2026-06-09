"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Loader2, ShieldAlert, User, Mail, Phone } from "lucide-react"
import { apiFetch, getMe } from "@/lib/api"

export default function SettingsPage() {
  const [user, setUser] = useState<{ fullName: string, email: string, phoneNumber: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const res = await getMe()
      if (res.success) {
        setUser(res.data)
      }
    } catch (err) {
      console.error("Failed to fetch user")
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsSaving(true)
    setSaved(false)
    try {
      const res = await apiFetch('/users/me', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: user.fullName,
          phoneNumber: user.phoneNumber,
        }),
      })
      if (res.success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (err) {
      console.error("Failed to update profile")
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Account Settings</h1>
        <p className="text-slate-500 mt-2 font-medium">Manage your administrator profile and platform security.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-4 bg-slate-200/50 p-1">
          <TabsTrigger value="profile" className="font-semibold data-[state=active]:bg-white data-[state=active]:text-blue-600">My Profile</TabsTrigger>
          <TabsTrigger value="security" className="font-semibold data-[state=active]:bg-white data-[state=active]:text-blue-600">Security</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <Card className="border-slate-200 shadow-sm relative overflow-hidden">
            {saved && (
                <div className="absolute top-0 inset-x-0 bg-emerald-500 text-white text-xs font-bold py-1 flex justify-center items-center gap-2 slide-in-from-top-2 animate-in duration-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Profile Updated Successfully
                </div>
            )}
            <form onSubmit={handleUpdateProfile}>
                <CardHeader className="pt-8">
                  <CardTitle className="text-xl">Personal Information</CardTitle>
                  <CardDescription>Update your public-facing admin details.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-slate-600 font-bold flex items-center gap-2">
                          <User className="w-4 h-4" /> Full Name
                        </Label>
                        <Input 
                            id="name" 
                            value={user?.fullName || ""} 
                            onChange={(e) => setUser(prev => prev ? { ...prev, fullName: e.target.value } : null)}
                            required 
                            className="bg-slate-50" 
                        />
                    </div>
                    <div className="space-y-2 text-slate-400">
                        <Label htmlFor="email" className="text-slate-600 font-bold flex items-center gap-2">
                          <Mail className="w-4 h-4" /> Email Address (Read-only)
                        </Label>
                        <Input id="email" value={user?.email || ""} readOnly className="bg-slate-100 cursor-not-allowed" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phone" className="text-slate-600 font-bold flex items-center gap-2">
                          <Phone className="w-4 h-4" /> Phone Number
                        </Label>
                        <Input 
                            id="phone" 
                            value={user?.phoneNumber || ""} 
                            onChange={(e) => setUser(prev => prev ? { ...prev, phoneNumber: e.target.value } : null)}
                            placeholder="0550..."
                            className="bg-slate-50" 
                        />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-slate-100 pt-6 bg-slate-50/50">
                  <Button type="submit" disabled={isSaving} className="bg-blue-600 hover:bg-blue-700 font-bold min-w-[200px] transition-all">
                      {isSaving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving Changes...</> : 'Save Profile'}
                  </Button>
                </CardFooter>
            </form>
          </Card>
        </TabsContent>
        
        <TabsContent value="security">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Password & Authentication</CardTitle>
              <CardDescription>Manage your security credentials.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between border border-slate-200 p-4 rounded-xl bg-slate-50/50">
                  <div className="flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-amber-500 mt-1" />
                      <div>
                        <h4 className="font-bold text-slate-800">Change Password</h4>
                        <p className="text-sm font-medium text-slate-500 mt-1">Recommended to update every 90 days.</p>
                      </div>
                  </div>
                  <Button variant="outline" className="font-bold">Update Password</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
