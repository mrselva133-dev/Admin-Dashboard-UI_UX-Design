import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../components/ui/sheet";
import {
  MessageSquare,
  Search,
  Eye,
  Trash2,
  Mail,
  User,
  Clock,
  CheckCircle,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

interface Message {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  replied: boolean;
  createdAt: string;
}

export function Messages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = () => {
    fetch('/api/messages')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const processedMessages = data.map(msg => ({
            _id: msg._id || '',
            name: msg.name || 'Unknown',
            email: msg.email || '',
            phone: msg.phone !== undefined && msg.phone !== null ? String(msg.phone) : '',
            message: msg.message || '',
            replied: msg.replied || false,
            createdAt: msg.createdAt || new Date().toISOString()
          }));
          setMessages(processedMessages);
        } else {
          setMessages([]);
        }
      })
      .catch(() => setMessages([]));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages(messages.filter(m => m._id !== id));
        toast.success("Message deleted successfully");
      }
    } catch (err) {
      toast.error("Failed to delete message");
    }
  };

  const handleMarkReplied = async (id: string) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replied: true }),
      });
      if (res.ok) {
        setMessages(messages.map(m => 
          m._id === id ? { ...m, replied: true } : m
        ));
        toast.success("Message marked as replied");
      }
    } catch (err) {
      toast.error("Failed to update message");
    }
  };

  const openDetails = (message: Message) => {
    setSelectedMessage(message);
    setIsDetailsOpen(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredMessages = messages.filter(msg =>
    msg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    msg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (msg.phone && msg.phone.includes(searchQuery)) ||
    msg.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = messages.filter(m => !m.replied).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Customer Messages</h1>
          <p className="text-gray-500 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread messages` : "All messages read"}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="w-5 h-5" />
              All Messages
            </CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
              <h3 className="font-medium text-gray-700">No messages found</h3>
              <p className="text-gray-500 text-sm mt-1">
                {searchQuery ? "Try a different search term" : "Customer messages will appear here"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Status</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="hidden lg:table-cell">Phone</TableHead>
                    <TableHead className="hidden md:table-cell">Message</TableHead>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMessages.map((msg) => (
                    <TableRow key={msg._id} className={!msg.replied ? "bg-blue-50/50" : ""}>
                      <TableCell>
                        {!msg.replied ? (
                          <Badge className="bg-blue-500 hover:bg-blue-600">New</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Replied
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          {msg.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-sm">{msg.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium">
                            {msg.phone && msg.phone.trim() !== '' ? msg.phone : 'N/A'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <p className="text-sm text-gray-600 max-w-xs truncate">
                          {msg.message}
                        </p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="w-3 h-3" />
                          {formatDate(msg.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDetails(msg)}
                            className="h-8 w-8"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {!msg.replied && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleMarkReplied(msg._id)}
                              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                              title="Mark as replied"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(msg._id)}
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Message Details</SheetTitle>
            <SheetDescription>
              View the full message from customer
            </SheetDescription>
          </SheetHeader>
          {selectedMessage && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-[#00eaceed] rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold">{selectedMessage.name}</h4>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {selectedMessage.email || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {selectedMessage.phone && selectedMessage.phone.trim() !== '' ? selectedMessage.phone : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-500">Received on</h5>
                <p className="text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {formatDate(selectedMessage.createdAt)}
                </p>
              </div>

              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-500">Message</h5>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-gray-800 whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4">
                {!selectedMessage.replied ? (
                  <Button
                    onClick={() => {
                      handleMarkReplied(selectedMessage._id);
                      setIsDetailsOpen(false);
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark as Replied
                  </Button>
                ) : (
                  <div className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-100 text-green-700 rounded-lg font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Already Replied
                  </div>
                )}
                <Button
                  variant="outline"
                  onClick={() => window.open(`mailto:${selectedMessage.email}`)}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Reply via Email
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
