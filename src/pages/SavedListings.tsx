import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MapPin, Calendar1 as Calendar, Gauge, Eye, Loader as Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type Listing = Database['public']['Tables']['listings']['Row'];

const SavedListings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSavedListings();
    }
  }, [user]);

  const fetchSavedListings = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data: savedData, error: savedError } = await supabase.
      from('saved_listings').
      select('listing_id').
      eq('user_id', user.id);

      if (savedError) throw savedError;

      if (!savedData || savedData.length === 0) {
        setListings([]);
        return;
      }

      const listingIds = savedData.map((s) => s.listing_id);

      const { data: listingsData, error: listingsError } = await supabase.
      from('listings').
      select('*').
      in('id', listingIds).
      order('created_at', { ascending: false });

      if (listingsError) throw listingsError;

      setListings(listingsData || []);
    } catch (error: any) {
      console.error('Error fetching saved listings:', error);
      toast.error('Failed to load saved listings');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (listingId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.
      from('saved_listings').
      delete().
      eq('user_id', user.id).
      eq('listing_id', listingId);

      if (error) throw error;

      setListings(listings.filter((l) => l.id !== listingId));
      toast.success('Removed from saved listings');
    } catch (error: any) {
      console.error('Error removing saved listing:', error);
      toast.error('Failed to remove listing');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>);

  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold mb-2">Saved Listings</h1>
          <p className="text-muted-foreground">Your favorite vehicles</p>
        </div>

        {listings.length === 0 ?
        <Card>
            <CardContent className="p-12 text-center">
              <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-heading text-xl font-semibold mb-2">No saved listings</h3>
              <p className="text-muted-foreground mb-6">
                Start saving listings to keep track of vehicles you're interested in
              </p>
              <Button onClick={() => navigate('/dashboard')} className="bg-primary hover:bg-primary/90">
                Browse Listings
              </Button>
            </CardContent>
          </Card> :

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) =>
          <Card
            key={listing.id}
            className="group cursor-pointer hover:shadow-lg transition-all duration-300">

                <div className="relative h-48 overflow-hidden rounded-t-lg">
                  <img
                src={listing.primary_image_url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400'}
                alt={listing.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />

                  {listing.is_featured &&
              <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground">
                      Featured
                    </Badge>
              }
                </div>
                <CardContent className="p-4">
                  <h3 className="font-heading font-semibold text-lg mb-2 line-clamp-1">
                    {listing.title}
                  </h3>
                  <p className="text-2xl font-bold text-primary mb-3">
                    ${listing.price.toLocaleString()}
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{listing.year}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gauge className="h-4 w-4" />
                      <span>{listing.mileage?.toLocaleString() || 'N/A'} miles</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span className="line-clamp-1">{listing.city}, {listing.state}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex gap-2">
                  <Button
                variant="outline"
                className="flex-1"
                onClick={() => navigate(`/listing/${listing.id}`)}>

                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                  <Button
                variant="outline"
                onClick={() => handleRemove(listing.id)}>

                    <Heart className="h-4 w-4 fill-current text-red-500" />
                  </Button>
                </CardFooter>
              </Card>
          )}
          </div>
        }
      </main>

      <Footer />
    </div>);

};

export default SavedListings;