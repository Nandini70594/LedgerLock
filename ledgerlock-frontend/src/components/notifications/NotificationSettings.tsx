import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import notificationService from '../../services/notificationService';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from '../ui/use-toast';

const NotificationSettings: React.FC = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [preferences, setPreferences] = useState({
    email: true,
    inApp: true,
    emailNotifications: {
      evidenceUpload: true,
      accessRequest: true,
      accessGranted: true,
      accessDenied: true,
      systemUpdate: true,
    },
    inAppNotifications: {
      evidenceUpload: true,
      accessRequest: true,
      accessGranted: true,
      accessDenied: true,
      systemUpdate: true,
    },
  });

  // Load user preferences
  useEffect(() => {
    if (!user?.id) return;

    const loadPreferences = async () => {
      try {
        setIsLoading(true);
        // In a real app, you would fetch the preferences from the API
        // For now, we'll use the default preferences
        if (user.notificationPreferences) {
          setPreferences(prev => ({
            ...prev,
            ...user.notificationPreferences,
          }));
        }
      } catch (error) {
        console.error('Error loading notification preferences:', error);
        toast({
          title: 'Error',
          description: 'Failed to load notification preferences',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadPreferences();
  }, [user]);

  const handleToggle = (section: 'email' | 'inApp', key?: string) => {
    if (key) {
      setPreferences(prev => ({
        ...prev,
        [`${section}Notifications`]: {
          ...prev[`${section}Notifications`],
          [key]: !prev[`${section}Notifications`][key],
        },
      }));
    } else {
      setPreferences(prev => ({
        ...prev,
        [section]: !prev[section],
      }));
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;

    try {
      setIsSaving(true);
      await notificationService.updatePreferences(user.id, preferences);
      toast({
        title: 'Success',
        description: 'Notification preferences updated successfully',
      });
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      toast({
        title: 'Error',
        description: 'Failed to update notification preferences',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Notification Settings</h2>
        <p className="text-gray-500">
          Manage how you receive notifications from LedgerLock
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notification Channels</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Email Notifications</h3>
              <p className="text-sm text-gray-500">
                Receive notifications via email
              </p>
            </div>
            <Switch
              checked={preferences.email}
              onCheckedChange={() => handleToggle('email')}
              disabled={isSaving}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">In-App Notifications</h3>
              <p className="text-sm text-gray-500">
                Show notifications within the application
              </p>
            </div>
            <Switch
              checked={preferences.inApp}
              onCheckedChange={() => handleToggle('inApp')}
              disabled={isSaving}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium">Email Notifications</h3>
            <p className="text-sm text-gray-500">
              Choose which email notifications you want to receive
            </p>
          </div>

          <div className="space-y-4">
            {Object.entries(preferences.emailNotifications).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <Label htmlFor={`email-${key}`} className="capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </Label>
                <Switch
                  id={`email-${key}`}
                  checked={value}
                  onCheckedChange={() => handleToggle('email', key)}
                  disabled={!preferences.email || isSaving}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>In-App Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium">In-App Notifications</h3>
            <p className="text-sm text-gray-500">
              Choose which notifications you want to see in the app
            </p>
          </div>

          <div className="space-y-4">
            {Object.entries(preferences.inAppNotifications).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <Label htmlFor={`inapp-${key}`} className="capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </Label>
                <Switch
                  id={`inapp-${key}`}
                  checked={value}
                  onCheckedChange={() => handleToggle('inApp', key)}
                  disabled={!preferences.inApp || isSaving}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>
    </div>
  );
};

export default NotificationSettings;
