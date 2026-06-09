"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  PlusCircle, Search, MoreHorizontal, CheckCircle2, XCircle, 
  Clock, MapPin, Phone, Mail, Building2, Filter, Loader2, RefreshCw, Eye, Trash2, Copy
} from "lucide-react";
import { apiFetch, isLoggedIn, deleteShop } from "@/lib/api";

type Shop = {
  id: string;
  name: string;
  bio?: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  city: string;
  district: string;
  chairs: number;
  rating: number;
  review_count: number;
  specialties?: string;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED';
  created_at: string;
};

export default function ShopsPage() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Action states
  const [actionTarget, setActionTarget] = useState<{ id: string, name: string, type: 'APPROVE' | 'REJECT' | 'DELETE' } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewShop, setViewShop] = useState<Shop | null>(null);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    fetchShops();
  }, [router]);

  const fetchShops = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/admin/shops');
      if (res.success) {
        setShops(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch shops", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!actionTarget) return;
    setIsProcessing(true);

    try {
      if (actionTarget.type === 'DELETE') {
        const res = await deleteShop(actionTarget.id);
        if (res.success) {
          setShops(prev => prev.filter(s => s.id !== actionTarget.id));
        }
      } else {
        const endpoint = actionTarget.type === 'APPROVE' 
          ? `/admin/shops/${actionTarget.id}/approve` 
          : `/admin/shops/${actionTarget.id}/reject`;
        const res = await apiFetch(endpoint, { method: 'PUT' });
        if (res.success) {
          setShops(prev => prev.map(s => 
            s.id === actionTarget.id 
              ? { ...s, status: actionTarget.type === 'APPROVE' ? 'ACTIVE' : 'REJECTED' } 
              : s
          ));
        }
      }
    } catch (err) {
      console.error(`Failed to ${actionTarget.type.toLowerCase()} shop`, err);
    } finally {
      setIsProcessing(false);
      setActionTarget(null);
    }
  };

  const copyToClipboard = (text: string) => {
    if (text) {
      navigator.clipboard.writeText(text);
      // Optional: Add a subtle toast here
    }
  };

  const filteredShops = useMemo(() => {
    return shops.filter(shop => {
      const matchesSearch = 
        shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shop.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shop.city.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === "ALL" || shop.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [shops, searchTerm, filterStatus]);

  const getStatusBadge = (status: Shop['status']) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">Active</Badge>;
      case 'PENDING':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200">Pending</Badge>;
      case 'REJECTED':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-red-200">Rejected</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Shops Management</h1>
          <p className="text-slate-500 mt-1 text-sm">Review, approve, and manage barber registrations.</p>
        </div>
        <Button onClick={fetchShops} disabled={loading} variant="outline" className="gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search shops, owners, or cities..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select 
            className="bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading && shops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <p className="text-slate-500 font-medium">Fetching shops data...</p>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <Building2 className="w-12 h-12 text-slate-300" />
            <p className="text-slate-500 font-medium">No shops found.</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-slate-700">Shop Details</TableHead>
                <TableHead className="font-bold text-slate-700">Owner Info</TableHead>
                <TableHead className="font-bold text-slate-700">Location</TableHead>
                <TableHead className="font-bold text-slate-700">Status</TableHead>
                <TableHead className="font-bold text-slate-700 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredShops.map((shop) => (
                <TableRow key={shop.id} className="hover:bg-slate-50/50">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">{shop.name}</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" /> Joined {new Date(shop.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-sm font-bold text-slate-800">{shop.owner_name}</span>
                      <div className="flex items-center gap-2 group cursor-pointer" onClick={() => copyToClipboard(shop.owner_email)}>
                        <Mail className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500" /> 
                        <span className="text-xs font-medium text-slate-600 group-hover:text-blue-600">{shop.owner_email}</span>
                        <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 text-blue-500 transition-opacity" />
                      </div>
                      <div className="flex items-center gap-2 group cursor-pointer" onClick={() => copyToClipboard(shop.owner_phone)}>
                        <Phone className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500" /> 
                        <span className="text-xs font-medium text-slate-600 group-hover:text-blue-600">{shop.owner_phone || 'N/A'}</span>
                        <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 text-blue-500 transition-opacity" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {shop.district}, {shop.city}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(shop.status)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[180px]">
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Manage Shop</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          
                          <DropdownMenuItem className="cursor-pointer font-medium" onClick={() => setViewShop(shop)}>
                            <Eye className="w-4 h-4 mr-2 text-blue-500" /> View Details
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />

                          {shop.status === 'PENDING' && (
                            <>
                              <DropdownMenuItem 
                                className="text-emerald-600 font-semibold focus:text-emerald-700 focus:bg-emerald-50 cursor-pointer"
                                onClick={() => setActionTarget({ id: shop.id, name: shop.name, type: 'APPROVE' })}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-2" /> Approve Shop
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-amber-600 font-semibold focus:text-amber-700 focus:bg-amber-50 cursor-pointer"
                                onClick={() => setActionTarget({ id: shop.id, name: shop.name, type: 'REJECT' })}
                              >
                                <XCircle className="w-4 h-4 mr-2" /> Reject Shop
                              </DropdownMenuItem>
                            </>
                          )}
                          {shop.status === 'ACTIVE' && (
                            <DropdownMenuItem 
                              className="text-amber-600 font-semibold focus:text-amber-700 focus:bg-amber-50 cursor-pointer"
                              onClick={() => setActionTarget({ id: shop.id, name: shop.name, type: 'REJECT' })}
                            >
                              <XCircle className="w-4 h-4 mr-2" /> Suspend Shop
                            </DropdownMenuItem>
                          )}
                          {shop.status === 'REJECTED' && (
                            <DropdownMenuItem 
                              className="text-emerald-600 font-semibold focus:text-emerald-700 focus:bg-emerald-50 cursor-pointer"
                                onClick={() => setActionTarget({ id: shop.id, name: shop.name, type: 'APPROVE' })}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-2" /> Re-Approve
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600 font-bold focus:text-red-700 focus:bg-red-50 cursor-pointer"
                            onClick={() => setActionTarget({ id: shop.id, name: shop.name, type: 'DELETE' })}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete Shop
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* View Details Dialog */}
      <Dialog open={!!viewShop} onOpenChange={() => setViewShop(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">{viewShop?.name}</DialogTitle>
            <DialogDescription>Full details and metadata for this shop.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-start gap-4">
              <span className="font-semibold text-slate-900 text-sm">Owner</span>
              <span className="col-span-3 text-sm text-slate-600">{viewShop?.owner_name} ({viewShop?.owner_email})</span>
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <span className="font-semibold text-slate-900 text-sm">Bio</span>
              <span className="col-span-3 text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                {viewShop?.bio || 'No bio provided.'}
              </span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="font-semibold text-slate-900 text-sm">Location</span>
              <span className="col-span-3 text-sm text-slate-600">{viewShop?.district}, {viewShop?.city}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="font-semibold text-slate-900 text-sm">Capacity</span>
              <span className="col-span-3 text-sm text-slate-600">{viewShop?.chairs} Chairs</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="font-semibold text-slate-900 text-sm">Reputation</span>
              <span className="col-span-3 text-sm text-slate-600 flex items-center gap-2">
                <span className="font-bold text-amber-500">★ {viewShop?.rating}</span> 
                <span className="text-xs">({viewShop?.review_count} reviews)</span>
              </span>
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <span className="font-semibold text-slate-900 text-sm">Specialties</span>
              <div className="col-span-3 flex flex-wrap gap-2">
                {viewShop?.specialties ? JSON.parse(viewShop.specialties).map((spec: string, i: number) => (
                  <Badge key={i} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {spec}
                  </Badge>
                )) : <span className="text-sm text-slate-500">None specified.</span>}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!actionTarget} onOpenChange={() => setActionTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className={actionTarget?.type === 'DELETE' ? 'text-red-600' : ''}>
              {actionTarget?.type === 'DELETE' ? 'Delete this shop permanently?' : 'Are you absolutely sure?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionTarget?.type === 'DELETE' ? (
                <>This action cannot be undone. This will permanently delete <strong>{actionTarget?.name}</strong> and remove all its data (appointments, services, subscriptions) from our servers.</>
              ) : (
                <>
                  This will {actionTarget?.type.toLowerCase()} the shop <strong>{actionTarget?.name}</strong>. 
                  {actionTarget?.type === 'APPROVE' 
                    ? " The barber will be able to access their dashboard and appear in search results." 
                    : " The shop will be hidden from users and the barber will be notified."}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                handleAction();
              }}
              disabled={isProcessing}
              className={
                actionTarget?.type === 'APPROVE' ? 'bg-emerald-600 hover:bg-emerald-700' : 
                actionTarget?.type === 'DELETE' ? 'bg-red-600 hover:bg-red-700 font-bold' : 
                'bg-amber-600 hover:bg-amber-700'
              }
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {actionTarget?.type === 'DELETE' ? 'Permanently Delete' : `Confirm ${actionTarget?.type === 'APPROVE' ? 'Approval' : 'Rejection'}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}