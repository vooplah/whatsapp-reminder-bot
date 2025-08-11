import { useQuery } from "@tanstack/react-query";
import { StatsCard } from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MessageCircle, CheckCircle, Users, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import type { Reminder, Conversation, SystemLog } from "@shared/schema";

interface Stats {
  activeReminders: number;
  totalMessages: number;
  successRate: number;
  activeUsers: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const { data: reminders, isLoading: remindersLoading } = useQuery<Reminder[]>({
    queryKey: ["/api/reminders"],
  });

  const { data: conversations, isLoading: conversationsLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const { data: logs, isLoading: logsLoading } = useQuery<SystemLog[]>({
    queryKey: ["/api/logs"],
  });

  const recentReminders = reminders?.slice(0, 3) || [];
  const recentConversations = conversations?.slice(0, 6) || [];
  const recentLogs = logs?.slice(0, 3) || [];

  if (statsLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h2>
          <p className="text-sm text-gray-500 mt-1">Monitor your WhatsApp reminder bot performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-700">Bot Active</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Reminders"
          value={stats?.activeReminders || 0}
          change="+12.5%"
          icon={<Clock className="w-6 h-6 text-blue-600" />}
          iconColor="bg-blue-100"
        />
        <StatsCard
          title="Messages Today"
          value={stats?.totalMessages || 0}
          change="+8.2%"
          icon={<MessageCircle className="w-6 h-6 text-whatsapp" />}
          iconColor="bg-whatsapp-light"
        />
        <StatsCard
          title="Success Rate"
          value={`${stats?.successRate?.toFixed(1) || 0}%`}
          change="+0.3%"
          icon={<CheckCircle className="w-6 h-6 text-green-600" />}
          iconColor="bg-green-100"
        />
        <StatsCard
          title="Active Users"
          value={stats?.activeUsers || 0}
          change="+18.1%"
          icon={<Users className="w-6 h-6 text-purple-600" />}
          iconColor="bg-purple-100"
        />
      </div>

      {/* Recent Activity & Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reminders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Reminders</CardTitle>
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800">
              View All
            </Button>
          </CardHeader>
          <CardContent>
            {remindersLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : recentReminders.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No reminders yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentReminders.map((reminder) => (
                  <div key={reminder.id} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      reminder.status === 'sent' ? 'bg-green-500' : 
                      reminder.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{reminder.reminderText}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-xs text-gray-500">
                          {reminder.phoneNumber.replace(/\d(?=\d{4})/g, "*")}
                        </span>
                        <span className="text-xs text-gray-500">
                          {format(new Date(reminder.scheduledTime), "MMM d 'at' h:mm a")}
                        </span>
                      </div>
                    </div>
                    <Badge variant={
                      reminder.status === 'sent' ? 'default' : 
                      reminder.status === 'failed' ? 'destructive' : 'secondary'
                    }>
                      {reminder.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Conversations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Conversations</CardTitle>
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800">
              View All
            </Button>
          </CardHeader>
          <CardContent>
            {conversationsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : recentConversations.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No conversations yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentConversations.reduce((acc: any[], conv, index) => {
                  if (index % 2 === 0) {
                    const botResponse = recentConversations[index + 1];
                    acc.push(
                      <div key={conv.id} className="space-y-3">
                        {/* User Message */}
                        <div className="flex justify-end">
                          <div className="max-w-xs lg:max-w-sm bg-whatsapp text-white rounded-2xl rounded-br-sm px-4 py-2">
                            <p className="text-sm">{conv.userMessage}</p>
                            <p className="text-xs opacity-75 mt-1">
                              {format(new Date(conv.timestamp), "h:mm a")}
                            </p>
                          </div>
                        </div>
                        {/* Bot Response */}
                        {botResponse && (
                          <div className="flex justify-start">
                            <div className="max-w-xs lg:max-w-sm bg-gray-100 text-gray-900 rounded-2xl rounded-bl-sm px-4 py-2">
                              <p className="text-sm">{botResponse.botResponse}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                {format(new Date(botResponse.timestamp), "h:mm a")}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return acc;
                }, [])}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* System Status & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Webhook Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-gray-900">Webhook Status</CardTitle>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Endpoint</span>
                <span className="text-sm font-mono text-gray-900">
                  {process.env.NODE_ENV === 'development' ? 'http://localhost:5000/api/webhook/whatsapp' : '/api/webhook/whatsapp'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Status</span>
                <span className="text-sm text-green-600 font-medium">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Logs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Logs</CardTitle>
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800">
              View All
            </Button>
          </CardHeader>
          <CardContent>
            {logsLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-100 rounded animate-pulse"></div>
                ))}
              </div>
            ) : recentLogs.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No logs yet</p>
              </div>
            ) : (
              <div className="space-y-3 text-sm font-mono">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-start space-x-3">
                    <Badge variant={
                      log.level === 'ERROR' ? 'destructive' :
                      log.level === 'WARN' ? 'outline' : 'secondary'
                    }>
                      {log.level}
                    </Badge>
                    <div className="flex-1">
                      <p className="text-gray-900">{log.message}</p>
                      <p className="text-gray-500 text-xs mt-1">
                        {format(new Date(log.timestamp), "yyyy-MM-dd HH:mm:ss")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
