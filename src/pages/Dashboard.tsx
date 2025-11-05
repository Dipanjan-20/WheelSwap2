import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Plus, MapPin, Calendar1 as Calendar, Gauge, CreditCard as Edit, Trash2, Eye, Heart, MessageSquare, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

type Listing = Database['public']['Tables']['listings']['Row'];
type Offer = Database['public']['Tables']['offers']['Row'];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [myOffers, setMyOffers] = useState<Offer[]>([]);
  const [receivedOffers, setReceivedOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const [myListingsRes, allListingsRes, myOffersRes, receivedOffersRes] = await Promise.all([
      supabase.
      from('listings').
      select('*').
      eq('seller_id', user.id).
      order('created_at', { ascending: false }),
      supabase.
      from('listings').
      select('*').
      eq('status', 'active').
      neq('seller_id', user.id).
      order('created_at', { ascending: false }),
      supabase.
      from('offers').
      select('*').
      eq('buyer_id', user.id).
      order('created_at', { ascending: false }),
      supabase.
      from('offers').
      select('*').
      eq('seller_id', user.id).
      order('created_at', { ascending: false })]
      );

      if (myListingsRes.error) throw myListingsRes.error;
      if (allListingsRes.error) throw allListingsRes.error;
      if (myOffersRes.error) throw myOffersRes.error;
      if (receivedOffersRes.error) throw receivedOffersRes.error;

      setMyListings(myListingsRes.data || []);
      setAllListings(allListingsRes.data || []);
      setMyOffers(myOffersRes.data || []);
      setReceivedOffers(receivedOffersRes.data || []);
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const { error } = await supabase.
      from('listings').
      delete().
      eq('id', listingId);

      if (error) throw error;

      toast.success('Listing deleted successfully');
      fetchDashboardData();
    } catch (error: any) {
      console.error('Error deleting listing:', error);
      toast.error('Failed to delete listing');
    }
  };

  const filteredListings = allListings.filter((listing) =>
  listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
  listing.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
  listing.model.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Manage your listings and offers</p>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="browse">Browse</TabsTrigger>
            <TabsTrigger value="my-listings">My Listings</TabsTrigger>
            <TabsTrigger value="my-offers">My Offers</TabsTrigger>
            <TabsTrigger value="received-offers">Received Offers</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search vehicles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10" />

              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) =>
              <Card
                key={listing.id}
                className="group cursor-pointer hover:shadow-lg transition-all duration-300"
                onClick={() => navigate(`/listing/${listing.id}`)}>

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
                    <Button variant="outline" className="flex-1" onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/listing/${listing.id}`);
                  }}>
                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </div>

            {filteredListings.length === 0 && !loading &&
            <div className="text-center py-12">
                <p className="text-muted-foreground">No listings found</p>
              </div>
            }
          </TabsContent>

          <TabsContent value="my-listings" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-semibold">My Listings</h2>
              <Button onClick={() => navigate('/create-listing')} className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Create Listing
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myListings.map((listing) =>
              <Card key={listing.id} className="group">
                  <div className="relative h-48 overflow-hidden rounded-t-lg">
                    <img
                    src={listing.primary_image_url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400'}
                    alt={listing.title}
                    className="w-full h-full object-cover" />

                    <Badge className="absolute top-2 right-2 bg-background/80">
                      {listing.status}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-heading font-semibold text-lg mb-2 line-clamp-1">
                      {listing.title}
                    </h3>
                    <p className="text-2xl font-bold text-primary mb-3">
                      ${listing.price.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span>{listing.view_count}</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0 flex gap-2">
                    <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/listing/${listing.id}`)}>

                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </Button>
                    <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/edit-listing/${listing.id}`)}>

                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteListing(listing.id)}>

                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </div>

            {myListings.length === 0 && !loading &&
            <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">You haven't created any listings yet</p>
                <Button onClick={() => navigate('/create-listing')} className="bg-primary hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Listing
                </Button>
              </div>
            }
          </TabsContent>

          <TabsContent value="my-offers" className="space-y-6">
            <h2 className="font-heading text-2xl font-semibold">Offers I've Made</h2>

            <div className="space-y-4">
              {myOffers.map((offer) =>
              <Card key={offer.id} className="p-6">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-primary" />
                        <span className="text-2xl font-bold">${offer.amount.toLocaleString()}</span>
                        <Badge variant={
                      offer.status === 'accepted' ? 'default' :
                      offer.status === 'rejected' ? 'destructive' :
                      offer.status === 'countered' ? 'secondary' : 'outline'
                      }>
                          {offer.status}
                        </Badge>
                      </div>
                      {offer.message &&
                    <p className="text-sm text-muted-foreground">{offer.message}</p>
                    }
                      {offer.counter_amount &&
                    <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Counter offer:</span>
                          <span className="font-semibold">${offer.counter_amount.toLocaleString()}</span>
                        </div>
                    }
                      <p className="text-xs text-muted-foreground">
                        {new Date(offer.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Message
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {myOffers.length === 0 && !loading &&
            <div className="text-center py-12">
                <p className="text-muted-foreground">You haven't made any offers yet</p>
              </div>
            }
          </TabsContent>

          <TabsContent value="received-offers" className="space-y-6">
            <h2 className="font-heading text-2xl font-semibold">Offers on My Listings</h2>

            <div className="space-y-4">
              {receivedOffers.map((offer) =>
              <Card key={offer.id} className="p-6">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-primary" />
                        <span className="text-2xl font-bold">${offer.amount.toLocaleString()}</span>
                        <Badge variant={
                      offer.status === 'accepted' ? 'default' :
                      offer.status === 'rejected' ? 'destructive' :
                      offer.status === 'countered' ? 'secondary' : 'outline'
                      }>
                          {offer.status}
                        </Badge>
                      </div>
                      {offer.message &&
                    <p className="text-sm text-muted-foreground">{offer.message}</p>
                    }
                      <p className="text-xs text-muted-foreground">
                        {new Date(offer.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {offer.status === 'pending' &&
                  <div className="flex gap-2">
                        <Button variant="default" size="sm" className="bg-primary hover:bg-primary/90">
                          Accept
                        </Button>
                        <Button variant="outline" size="sm">
                          Counter
                        </Button>
                        <Button variant="outline" size="sm">
                          Reject
                        </Button>
                      </div>
                  }
                  </div>
                </Card>
              )}
            </div>

            {receivedOffers.length === 0 && !loading &&
            <div className="text-center py-12">
                <p className="text-muted-foreground">No offers received yet</p>
              </div>
            }
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>);

};

export default Dashboard;