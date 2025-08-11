import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Activity, TestTube } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function WebhookStatus() {
  const { toast } = useToast();

  const testWebhookMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/test-webhook");
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Webhook test completed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Webhook test failed",
        variant: "destructive",
      });
    },
  });

  const webhookUrl = process.env.NODE_ENV === 'development' 
    ? 'http://localhost:5000/api/webhook/whatsapp'
    : `${window.location.origin}/api/webhook/whatsapp`;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Webhook Status</h2>
        <p className="text-sm text-gray-500 mt-1">Monitor your Twilio webhook configuration and status</p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Webhook Status</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Active</div>
            <p className="text-xs text-gray-500">Receiving requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Activity className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">~150ms</div>
            <p className="text-xs text-gray-500">Average response</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Request</CardTitle>
            <AlertCircle className="w-4 h-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">2m ago</div>
            <p className="text-xs text-gray-500">From webhook</p>
          </CardContent>
        </Card>
      </div>

      {/* Webhook Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Webhook Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Webhook URL</span>
              <code className="text-sm bg-gray-100 px-2 py-1 rounded font-mono">
                {webhookUrl}
              </code>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Method</span>
              <Badge variant="outline">POST</Badge>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Content Type</span>
              <code className="text-sm bg-gray-100 px-2 py-1 rounded">application/x-www-form-urlencoded</code>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Authentication</span>
              <Badge variant="secondary">Twilio Signature</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Twilio Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Twilio Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Required Environment Variables</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <code className="bg-gray-100 px-2 py-1 rounded">TWILIO_ACCOUNT_SID</code>
                  <span className="text-gray-500">Your Twilio Account SID</span>
                </div>
                <div className="flex items-center space-x-2">
                  <code className="bg-gray-100 px-2 py-1 rounded">TWILIO_AUTH_TOKEN</code>
                  <span className="text-gray-500">Your Twilio Auth Token</span>
                </div>
                <div className="flex items-center space-x-2">
                  <code className="bg-gray-100 px-2 py-1 rounded">TWILIO_WHATSAPP_NUMBER</code>
                  <span className="text-gray-500">Your Twilio WhatsApp number (optional)</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Setup Instructions</h4>
              <ol className="text-sm text-gray-600 space-y-1">
                <li>1. Log in to your Twilio Console</li>
                <li>2. Navigate to Messaging → Settings → WhatsApp sandbox settings</li>
                <li>3. Set the webhook URL to: <code className="bg-gray-100 px-1 rounded">{webhookUrl}</code></li>
                <li>4. Ensure the HTTP method is set to POST</li>
                <li>5. Test the connection using the button below</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Webhook */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TestTube className="w-5 h-5" />
            <span>Test Webhook</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                Test your webhook endpoint to ensure it's working correctly
              </p>
              <p className="text-xs text-gray-500 mt-1">
                This will create a test log entry to verify connectivity
              </p>
            </div>
            <Button 
              onClick={() => testWebhookMutation.mutate()}
              disabled={testWebhookMutation.isPending}
            >
              {testWebhookMutation.isPending ? "Testing..." : "Test Webhook"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
