import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false, // We handle the sound manually to bypass silent switch
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface NotificationManagerProps {
  onNewAlert?: (title: string, message: string) => void;
  activeRepId?: string;
}

export function NotificationManager({ onNewAlert, activeRepId }: NotificationManagerProps) {
  const soundRef = useRef<Audio.Sound | null>(null);

  const playDingDong = async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/notification.wav')
      );
      soundRef.current = sound;
      await sound.setVolumeAsync(1.0);
      await sound.playAsync();
    } catch (error) {
      console.warn('Failed to play notification sound', error);
    }
  };

  const onNewAlertRef = useRef(onNewAlert);
  useEffect(() => {
    onNewAlertRef.current = onNewAlert;
  }, [onNewAlert]);

  const notify = async (title: string, body: string) => {
    if (onNewAlertRef.current) {
      onNewAlertRef.current(title, body);
    }
    await playDingDong();
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { url: '/call-center' } },
      trigger: null,
    });
  };

  useEffect(() => {
    // Listen for any incoming push notification (e.g. from Webhook) while app is open
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      playDingDong();
      if (onNewAlertRef.current) {
        const title = notification.request.content.title || 'Notification';
        const body = notification.request.content.body || '';
        onNewAlertRef.current(title, body);
      }
    });
    const requestPermissionsAndToken = async () => {
      if (Platform.OS !== 'web') {
        let finalStatus = (await Notifications.getPermissionsAsync()).status;
        if (finalStatus !== 'granted') {
          finalStatus = (await Notifications.requestPermissionsAsync()).status;
        }

        if (finalStatus === 'granted') {
          try {
            // Get the token that uniquely identifies this device
            const tokenResponse = await Notifications.getExpoPushTokenAsync();
            const pushToken = tokenResponse.data;
            
            // Upsert the token to our Supabase database
            if (pushToken && activeRepId) {
              await supabase.from('push_tokens').upsert(
                { token: pushToken, user_id: activeRepId },
                { onConflict: 'token' }
              );
            }
          } catch (error) {
            console.warn('Failed to get or save push token:', error);
          }
        }
      }
    };
    requestPermissionsAndToken();

    return () => {
      subscription.remove();
    };
  }, [activeRepId]);

  useEffect(() => {
    // Set up Supabase Realtime listeners
    const ordersSubscription = supabase
      .channel('public:orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          // New Order - only notify if assigned to current rep
          const status = payload.new.status;
          const assignedRep = payload.new.assigned_call_rep_id;
          
          if (status === 'NEW' && assignedRep === activeRepId) {
            notify('🚨 New Order Alert', 'A new order has just been assigned to you!');
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          const oldStatus = payload.old.status;
          const newStatus = payload.new.status;
          const assignedRep = payload.new.assigned_call_rep_id;
          
          if (oldStatus !== newStatus && assignedRep === activeRepId) {
            if (newStatus === 'SCHEDULED') {
              notify('🗓️ Order Scheduled', 'An order assigned to you has been scheduled for follow-up.');
            } else if (newStatus === 'CANCELLED') {
              notify('⚠️ Abandoned Order', 'An order assigned to you was just marked as cancelled/abandoned.');
            }
          }
        }
      )
      .subscribe();

    const cartsSubscription = supabase
      .channel('public:abandoned_carts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'abandoned_carts' },
        (payload) => {
          const assignedRep = payload.new.assigned_call_rep_id;
          if (assignedRep === activeRepId) {
             notify('🛒 Abandoned Cart', 'A new abandoned cart has been assigned to you!');
          }
        }
      )
      .subscribe();

    return () => {
      // Removed invalid scope subscription
      supabase.removeChannel(ordersSubscription);
      supabase.removeChannel(cartsSubscription);
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, [activeRepId]);

  // This is a headless component, it renders nothing
  return null;
}
