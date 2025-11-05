import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Calendar1 as Calendar, Gauge, Heart, MessageSquare, DollarSign, Check as CheckCircle, Loader as Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

type Listing = Database['public']['Tables']['listings']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [seller, setSeller] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchListing();
      incrementViewCount();
      if (user) {
        checkIfSaved();
      }
    }
  }, [id, user]);

  const fetchListing = async () => {
    try {
      setLoading(true);

      const { data: listingData, error: listingError } = await supabase.
      from('listings').
      select('*').
      eq('id', id).
      single();

      if (listingError) throw listingError;

      setListing(listingData);

      const { data: sellerData, error: sellerError } = await supabase.
      from('profiles').
      select('*').
      eq('id', listingData.seller_id).
      single();

      if (sellerError) throw sellerError;

      setSeller(sellerData);
    } catch (error: any) {
      console.error('Error fetching listing:', error);
      toast.error('Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  const incrementViewCount = async () => {
    try {
      await supabase.rpc('increment_listing_views', { p_listing_id: id });
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const checkIfSaved = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase.
      from('saved_listings').
      select('id').
      eq('user_id', user.id).
      eq('listing_id', id).
      single();

      if (error && error.code !== 'PGRST116') throw error;

      setIsSaved(!!data);
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  const handleSaveToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (isSaved) {
        const { error } = await supabase.
        from('saved_listings').
        delete().
        eq('user_id', user.id).
        eq('listing_id', id);

        if (error) throw error;

        setIsSaved(false);
        toast.success('Removed from saved listings');
      } else {
        const { error } = await supabase.
        from('saved_listings').
        insert({
          user_id: user.id,
          listing_id: id!
        });

        if (error) throw error;

        setIsSaved(true);
        toast.success('Added to saved listings');
      }
    } catch (error: any) {
      console.error('Error toggling save:', error);
      toast.error('Failed to update saved status');
    }
  };

  const handleSubmitOffer = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!offerAmount || parseFloat(offerAmount) <= 0) {
      toast.error('Please enter a valid offer amount');
      return;
    }

    try {
      setSubmittingOffer(true);

      const { error } = await supabase.
      from('offers').
      insert({
        listing_id: id!,
        buyer_id: user.id,
        seller_id: listing!.seller_id,
        amount: parseFloat(offerAmount),
        message: offerMessage,
        status: 'pending'
      });

      if (error) throw error;

      toast.success('Offer submitted successfully!');
      setDialogOpen(false);
      setOfferAmount('');
      setOfferMessage('');
    } catch (error: any) {
      console.error('Error submitting offer:', error);
      toast.error('Failed to submit offer');
    } finally {
      setSubmittingOffer(false);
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

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Listing not found</h2>
            <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
          </div>
        </div>
        <Footer />
      </div>);

  }

  const images = listing.images as string[] || [];
  const features = listing.features as string[] || [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
              <img
                src={listing.primary_image_url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800'}
                alt={listing.title}
                className="w-full h-full object-cover" />

              {listing.is_featured &&
              <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">
                  Featured
                </Badge>
              }
            </div>

            {images.length > 0 &&
            <div className="grid grid-cols-4 gap-4">
                {images.slice(0, 4).map((image, index) =>
              <div key={index} className="aspect-video rounded-lg overflow-hidden bg-muted">
                    <img
                  src={image}
                  alt={`${listing.title} ${index + 1}`}
                  className="w-full h-full object-cover" />

                  </div>
              )}
              </div>
            }

            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <h1 className="font-heading text-3xl font-bold mb-2">{listing.title}</h1>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{listing.city}, {listing.state}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{listing.year}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Gauge className="h-4 w-4" />
                      <span>{listing.mileage?.toLocaleString() || 'N/A'} miles</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h2 className="font-heading text-xl font-semibold mb-2">Description</h2>
                  <p className="text-muted-foreground whitespace-pre-wrap">{listing.description}</p>
                </div>

                <Separator />

                <div>
                  <h2 className="font-heading text-xl font-semibold mb-4">Vehicle Details</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Make</p>
                      <p className="font-semibold">{listing.make}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Model</p>
                      <p className="font-semibold">{listing.model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Year</p>
                      <p className="font-semibold">{listing.year}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Condition</p>
                      <p className="font-semibold">{listing.condition || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Mileage</p>
                      <p className="font-semibold">{listing.mileage?.toLocaleString() || 'N/A'} miles</p>
                    </div>
                    {listing.vin &&
                    <div>
                        <p className="text-sm text-muted-foreground">VIN</p>
                        <p className="font-semibold font-mono text-sm">{listing.vin}</p>
                      </div>
                    }
                  </div>
                </div>

                {features.length > 0 &&
                <>
                    <Separator />
                    <div>
                      <h2 className="font-heading text-xl font-semibold mb-4">Features</h2>
                      <div className="grid grid-cols-2 gap-2">
                        {features.map((feature, index) =>
                      <div key={index} className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-primary" />
                            <span className="text-sm">{feature}</span>
                          </div>
                      )}
                      </div>
                    </div>
                  </>
                }
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-20">
              <CardContent className="p-6 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Price</p>
                  <p className="text-4xl font-bold text-primary">${listing.price.toLocaleString()}</p>
                </div>

                <Separator />

                {seller &&
                <div>
                    <p className="text-sm text-muted-foreground mb-2">Seller</p>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-primary font-semibold text-lg">
                          {seller.full_name?.charAt(0) || 'S'}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold">{seller.full_name || 'Seller'}</p>
                        {seller.verification_status === 'verified' &&
                      <Badge variant="secondary" className="text-xs">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Verified
                          </Badge>
                      }
                      </div>
                    </div>
                  </div>
                }

                <Separator />

                {user?.id !== listing.seller_id &&
                <div className="space-y-3">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-primary hover:bg-primary/90">
                          <DollarSign className="mr-2 h-4 w-4" />
                          Make an Offer
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Make an Offer</DialogTitle>
                          <DialogDescription>
                            Submit your offer for this vehicle. The seller will be notified.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="amount">Offer Amount ($)</Label>
                            <Input
                            id="amount"
                            type="number"
                            placeholder="Enter your offer"
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value)} />

                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="message">Message (Optional)</Label>
                            <Textarea
                            id="message"
                            placeholder="Add a message to your offer..."
                            value={offerMessage}
                            onChange={(e) => setOfferMessage(e.target.value)}
                            rows={4} />

                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleSubmitOffer} disabled={submittingOffer} className="bg-primary hover:bg-primary/90">
                            {submittingOffer ?
                          <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                              </> :

                          'Submit Offer'
                          }
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Button variant="outline" className="w-full">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Contact Seller
                    </Button>

                    <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleSaveToggle}>

                      <Heart className={`mr-2 h-4 w-4 ${isSaved ? 'fill-current text-red-500' : ''}`} />
                      {isSaved ? 'Saved' : 'Save Listing'}
                    </Button>
                  </div>
                }

                {user?.id === listing.seller_id &&
                <div className="space-y-3">
                    <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate(`/edit-listing/${listing.id}`)}>

                      Edit Listing
                    </Button>
                  </div>
                }
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>);

};

export default ListingDetail;