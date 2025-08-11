import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Reminder } from "@shared/schema";

export default function Reminders() {
  const { toast } = useToast();
  
  const { data: reminders, isLoading } = useQuery<Reminder[]>({
    queryKey: ["/api/reminders"],
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/reminders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Reminder cancelled successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel reminder",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const pendingReminders = reminders?.filter(r => r.status === 'pending') || [];
  const completedReminders = reminders?.filter(r => r.status !== 'pending') || [];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Reminders</h2>
        <p className="text-sm text-gray-500 mt-1">Manage scheduled and completed reminders</p>
      </div>

      {/* Pending Reminders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Pending Reminders ({pendingReminders.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingReminders.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No pending reminders</h3>
              <p className="text-gray-500">All reminders have been completed or there are no scheduled reminders.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingReminders.map((reminder) => (
                <div key={reminder.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <h4 className="font-medium text-gray-900">{reminder.reminderText}</h4>
                    </div>
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span>📱 {reminder.phoneNumber.replace(/\d(?=\d{4})/g, "*")}</span>
                      <span>📅 {format(new Date(reminder.scheduledTime), "EEEE, MMMM d, yyyy 'at' h:mm a")}</span>
                      <span>✉️ "{reminder.originalMessage}"</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{reminder.status}</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteReminderMutation.mutate(reminder.id)}
                      disabled={deleteReminderMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completed Reminders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Completed Reminders ({completedReminders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {completedReminders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No completed reminders yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedReminders.slice(0, 10).map((reminder) => (
                <div key={reminder.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        reminder.status === 'sent' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <h4 className="font-medium text-gray-900">{reminder.reminderText}</h4>
                    </div>
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span>📱 {reminder.phoneNumber.replace(/\d(?=\d{4})/g, "*")}</span>
                      <span>📅 {format(new Date(reminder.scheduledTime), "MMM d, yyyy 'at' h:mm a")}</span>
                    </div>
                  </div>
                  <Badge variant={reminder.status === 'sent' ? 'default' : 'destructive'}>
                    {reminder.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
