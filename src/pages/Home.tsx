import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, Calendar1 as Calendar, Gauge, Check as CheckCircle, Star, ArrowRight, Shield, MessageSquare, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

type Listing = Database['public']['Tables']['listings']['Row'];
type Review = Database['public']['Tables']['reviews']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

const Home = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [listingsRes, categoriesRes, reviewsRes] = await Promise.all([
      supabase.
      from('listings').
      select('*').
      eq('status', 'active').
      order('created_at', { ascending: false }).
      limit(8),
      supabase.
      from('categories').
      select('*').
      eq('is_active', true).
      order('name'),
      supabase.
      from('reviews').
      select('*').
      eq('is_verified', true).
      order('created_at', { ascending: false }).
      limit(6)]
      );

      if (listingsRes.error) throw listingsRes.error;
      if (categoriesRes.error) throw categoriesRes.error;
      if (reviewsRes.error) throw reviewsRes.error;

      setListings(listingsRes.data || []);
      setCategories(categoriesRes.data || []);
      setReviews(reviewsRes.data || []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (selectedCategory !== 'all') params.append('category', selectedCategory);
    navigate(`/dashboard?${params.toString()}`);
  };

  const filteredListings = listings.filter((listing) => {
    const matchesSearch = !searchQuery ||
    listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.model.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || listing.category_id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/10 py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h1 className="font-heading text-4xl md:text-6xl font-bold tracking-tight">
              Find Your Perfect Vehicle
            </h1>
            <p className="text-xl text-muted-foreground">
              Browse thousands of verified listings from trusted sellers. Buy and sell with confidence.
            </p>

            <div className="bg-background/80 backdrop-blur-sm p-6 rounded-xl shadow-lg space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Search by make, model, or keyword..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-10 h-12" />

                </div>
                <Button onClick={handleSearch} size="lg" className="bg-primary hover:bg-primary/90 h-12 px-8">
                  Search
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedCategory === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory('all')}
                  className={selectedCategory === 'all' ? 'bg-primary' : ''}>

                  All Categories
                </Button>
                {categories.map((category) =>
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={selectedCategory === category.id ? 'bg-primary' : ''}>

                    {category.name}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="listings" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Featured Listings</h2>
            <p className="text-muted-foreground">Discover the latest vehicles from verified sellers</p>
          </div>

          {loading ?
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) =>
            <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-muted rounded-t-lg" />
                  <CardContent className="p-4 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
            )}
            </div> :

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredListings.map((listing) =>
            <Card
              key={listing.id}
              className="group cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden"
              onClick={() => navigate(`/listing/${listing.id}`)}>

                  <div className="relative h-48 overflow-hidden">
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
                  <CardFooter className="p-4 pt-0">
                    <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
            )}
            </div>
          }

          {!loading && filteredListings.length === 0 &&
          <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No listings found. Try adjusting your search.</p>
            </div>
          }
        </div>
      </section>

      <section id="how-it-works" className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground">Simple, secure, and transparent vehicle marketplace</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-xl mb-2">Browse & Search</h3>
              <p className="text-muted-foreground">
                Search through thousands of verified vehicle listings with detailed information and photos
              </p>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-xl mb-2">Connect & Negotiate</h3>
              <p className="text-muted-foreground">
                Chat directly with sellers, make offers, and negotiate the best deal for your needs
              </p>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-xl mb-2">Complete Purchase</h3>
              <p className="text-muted-foreground">
                Finalize your purchase with confidence through our secure platform and verified sellers
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Why Choose WheelSwap</h2>
            <p className="text-muted-foreground">Your trusted partner in vehicle transactions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Verified Sellers</h3>
              <p className="text-sm text-muted-foreground">All sellers are verified for your safety</p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Quality Listings</h3>
              <p className="text-sm text-muted-foreground">Detailed vehicle information and photos</p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Direct Communication</h3>
              <p className="text-sm text-muted-foreground">Chat directly with buyers and sellers</p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Best Prices</h3>
              <p className="text-sm text-muted-foreground">Competitive pricing and negotiation</p>
            </div>
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">What Our Users Say</h2>
            <p className="text-muted-foreground">Real experiences from real customers</p>
          </div>

          {reviews.length > 0 ?
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((review) =>
            <Card key={review.id} className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) =>
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />

                )}
                  </div>
                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {review.comment || 'Great experience!'}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-semibold">U</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Verified Buyer</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Card>
            )}
            </div> :

          <div className="text-center py-12">
              <p className="text-muted-foreground">No reviews yet. Be the first to share your experience!</p>
            </div>
          }
        </div>
      </section>

      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Next Vehicle?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of satisfied buyers and sellers on WheelSwap
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate('/signup')}
              className="bg-background text-foreground hover:bg-background/90">

              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToSection('listings')}
              className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10">

              Browse Listings
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>);

};

export default Home;