import { supabase } from '../lib/supabase';

export const trackEvent = async (
    eventType: 'view' | 'add_to_cart' | 'search' | 'checkout_start',
    productId?: string,
    metadata: any = {}
) => {
    const { data: { session } } = await supabase.auth.getSession();
    let guestId = localStorage.getItem('guest_id');

    if (!guestId) {
        guestId = 'guest_' + Math.random().toString(36).slice(2, 11);
        localStorage.setItem('guest_id', guestId);
    }

    try {
        const { error } = await supabase.from('analytics_events').insert([{
            event_type: eventType,
            product_id: productId,
            user_id: session?.user?.id || null,
            guest_id: guestId,
            metadata: metadata,
        }]);

        if (error) console.error('Tracking Error:', error);
    } catch (error) {
        console.error('Failed to track event', error);
    }
};
