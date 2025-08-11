import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";
import { format } from "date-fns";
import type { Conversation } from "@shared/schema";

export default function Conversations() {
  const { data: conversations, isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Group conversations by phone number
  const groupedConversations = conversations?.reduce((acc, conv) => {
    if (!acc[conv.phoneNumber]) {
      acc[conv.phoneNumber] = [];
    }
    acc[conv.phoneNumber].push(conv);
    return acc;
  }, {} as Record<string, Conversation[]>) || {};

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Conversations</h2>
        <p className="text-sm text-gray-500 mt-1">WhatsApp conversations with your reminder bot</p>
      </div>

      {Object.keys(groupedConversations).length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
              <p className="text-gray-500">
                Start by sending a WhatsApp message to your bot to see conversations here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedConversations).map(([phoneNumber, convs]) => (
            <Card key={phoneNumber}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MessageCircle className="w-5 h-5" />
                    <span>{phoneNumber.replace(/\d(?=\d{4})/g, "*")}</span>
                  </div>
                  <Badge variant="outline">{convs.length} messages</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {convs.map((conv) => (
                    <div key={conv.id} className="space-y-3">
                      {/* User Message */}
                      <div className="flex justify-end">
                        <div className="max-w-md bg-whatsapp text-white rounded-2xl rounded-br-sm px-4 py-2">
                          <p className="text-sm">{conv.userMessage}</p>
                          <div className="flex items-center justify-between mt-2">
                            <Badge variant="secondary" className="text-xs bg-whatsapp/20 text-white border-white/20">
                              {conv.messageType}
                            </Badge>
                            <p className="text-xs opacity-75">
                              {format(new Date(conv.timestamp), "MMM d, h:mm a")}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Bot Response */}
                      <div className="flex justify-start">
                        <div className="max-w-md bg-gray-100 text-gray-900 rounded-2xl rounded-bl-sm px-4 py-2">
                          <p className="text-sm">{conv.botResponse}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {format(new Date(conv.timestamp), "MMM d, h:mm a")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
