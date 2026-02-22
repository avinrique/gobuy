/* eslint-disable @typescript-eslint/no-require-imports */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/substore-nepal';

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  phone: String,
  password: String,
  role: { type: String, default: 'user' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  name: String,
  slug: { type: String, unique: true },
  description: String,
  shortDescription: String,
  category: String,
  platform: String,
  deliveryType: String,
  image: String,
  features: [{ label: String, value: String }],
  pricingTiers: [{ duration: String, price: Number, originalPrice: Number }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

const SiteSettingSchema = new mongoose.Schema({
  key: { type: String, unique: true },
  value: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const User = mongoose.models.User || mongoose.model('User', UserSchema);
  const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
  const SiteSetting = mongoose.models.SiteSetting || mongoose.model('SiteSetting', SiteSettingSchema);

  // Seed admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  await User.findOneAndUpdate(
    { email: 'admin@substorenepal.com' },
    { name: 'Admin', email: 'admin@substorenepal.com', password: adminPassword, role: 'admin' },
    { upsert: true }
  );
  console.log('Admin user created: admin@substorenepal.com / admin123');

  // Seed products
  const products = [
    {
      name: 'Netflix Premium',
      slug: 'netflix-premium',
      description: 'Enjoy Netflix Premium with 4K Ultra HD streaming, unlimited downloads, and access on up to 4 screens simultaneously. Watch the latest movies, series, and documentaries from around the world.',
      shortDescription: '4K Ultra HD streaming on up to 4 screens',
      category: 'Streaming',
      platform: 'Netflix',
      deliveryType: 'shared_credentials',
      image: 'https://images.unsplash.com/photo-1574375927938-d5a98e8d7e28?w=800',
      features: [
        { label: 'Resolution', value: '4K Ultra HD + HDR' },
        { label: 'Screens', value: 'Up to 4 simultaneous' },
        { label: 'Downloads', value: 'Unlimited' },
        { label: 'Ad-free', value: 'Yes' },
      ],
      pricingTiers: [
        { duration: '1 Month', price: 249, originalPrice: 1490 },
        { duration: '3 Months', price: 699, originalPrice: 4470 },
        { duration: '6 Months', price: 1299, originalPrice: 8940 },
        { duration: '12 Months', price: 2399, originalPrice: 17880 },
      ],
      isActive: true,
      isFeatured: true,
      sortOrder: 1,
    },
    {
      name: 'Spotify Premium',
      slug: 'spotify-premium',
      description: 'Listen to over 100 million songs ad-free with Spotify Premium. Download music for offline listening, enjoy high-quality audio, and discover new music tailored to your taste.',
      shortDescription: 'Ad-free music streaming with offline downloads',
      category: 'Music',
      platform: 'Spotify',
      deliveryType: 'shared_credentials',
      image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=800',
      features: [
        { label: 'Songs', value: '100M+ tracks' },
        { label: 'Audio Quality', value: 'Very High (320kbps)' },
        { label: 'Offline Mode', value: 'Yes' },
        { label: 'Ad-free', value: 'Yes' },
      ],
      pricingTiers: [
        { duration: '1 Month', price: 149, originalPrice: 699 },
        { duration: '3 Months', price: 399, originalPrice: 2097 },
        { duration: '6 Months', price: 749, originalPrice: 4194 },
        { duration: '12 Months', price: 1399, originalPrice: 8388 },
      ],
      isActive: true,
      isFeatured: true,
      sortOrder: 2,
    },
    {
      name: 'YouTube Premium',
      slug: 'youtube-premium',
      description: 'Watch YouTube without ads, play videos in the background, and download for offline viewing. Also includes YouTube Music Premium for ad-free music streaming.',
      shortDescription: 'Ad-free YouTube + YouTube Music included',
      category: 'Streaming',
      platform: 'YouTube Premium',
      deliveryType: 'shared_credentials',
      image: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=800',
      features: [
        { label: 'Ad-free', value: 'YouTube + YouTube Music' },
        { label: 'Background play', value: 'Yes' },
        { label: 'Offline downloads', value: 'Yes' },
        { label: 'YouTube Music', value: 'Included' },
      ],
      pricingTiers: [
        { duration: '1 Month', price: 199, originalPrice: 799 },
        { duration: '3 Months', price: 549, originalPrice: 2397 },
        { duration: '6 Months', price: 999, originalPrice: 4794 },
        { duration: '12 Months', price: 1799, originalPrice: 9588 },
      ],
      isActive: true,
      isFeatured: true,
      sortOrder: 3,
    },
    {
      name: 'Amazon Prime Video',
      slug: 'amazon-prime-video',
      description: 'Stream thousands of movies and TV shows with Amazon Prime Video. Enjoy originals like The Boys, Rings of Power, and more in up to 4K UHD.',
      shortDescription: 'Stream movies, shows & originals in 4K',
      category: 'Streaming',
      platform: 'Amazon Prime',
      deliveryType: 'shared_credentials',
      image: 'https://images.unsplash.com/photo-1621600411688-4be93cd68504?w=800',
      features: [
        { label: 'Resolution', value: 'Up to 4K UHD' },
        { label: 'Originals', value: 'Amazon Originals included' },
        { label: 'Downloads', value: 'Available' },
        { label: 'Devices', value: 'Multi-device support' },
      ],
      pricingTiers: [
        { duration: '1 Month', price: 199, originalPrice: 899 },
        { duration: '3 Months', price: 549, originalPrice: 2697 },
        { duration: '6 Months', price: 999, originalPrice: 5394 },
        { duration: '12 Months', price: 1799, originalPrice: 10788 },
      ],
      isActive: true,
      isFeatured: true,
      sortOrder: 4,
    },
    {
      name: 'Disney+ Premium',
      slug: 'disney-plus-premium',
      description: 'Access Disney, Pixar, Marvel, Star Wars, and National Geographic content. Stream in 4K UHD with Dolby Atmos sound on up to 4 devices.',
      shortDescription: 'Disney, Marvel, Star Wars & more in 4K',
      category: 'Streaming',
      platform: 'Disney+',
      deliveryType: 'shared_credentials',
      image: 'https://images.unsplash.com/photo-1640499900704-b00dd6a1103a?w=800',
      features: [
        { label: 'Content', value: 'Disney, Marvel, Star Wars, Pixar' },
        { label: 'Resolution', value: '4K UHD + Dolby Atmos' },
        { label: 'Downloads', value: 'Unlimited' },
        { label: 'Profiles', value: 'Up to 7' },
      ],
      pricingTiers: [
        { duration: '1 Month', price: 199, originalPrice: 899 },
        { duration: '3 Months', price: 549, originalPrice: 2697 },
        { duration: '12 Months', price: 1899, originalPrice: 10788 },
      ],
      isActive: true,
      isFeatured: true,
      sortOrder: 5,
    },
    {
      name: 'HBO Max',
      slug: 'hbo-max',
      description: 'Stream HBO originals, blockbuster movies, and exclusive series. Enjoy content from HBO, DC, Cartoon Network, and more.',
      shortDescription: 'HBO originals, movies & exclusive series',
      category: 'Streaming',
      platform: 'HBO Max',
      deliveryType: 'shared_credentials',
      image: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800',
      features: [
        { label: 'Content', value: 'HBO, DC, Warner Bros' },
        { label: 'Resolution', value: '4K UHD' },
        { label: 'Downloads', value: 'Up to 30 titles' },
        { label: 'Profiles', value: 'Up to 5' },
      ],
      pricingTiers: [
        { duration: '1 Month', price: 249, originalPrice: 999 },
        { duration: '3 Months', price: 699, originalPrice: 2997 },
        { duration: '12 Months', price: 2499, originalPrice: 11988 },
      ],
      isActive: true,
      isFeatured: false,
      sortOrder: 6,
    },
  ];

  for (const product of products) {
    await Product.findOneAndUpdate(
      { slug: product.slug },
      product,
      { upsert: true }
    );
  }
  console.log(`Seeded ${products.length} products`);

  // Seed site settings
  await SiteSetting.findOneAndUpdate(
    { key: 'bank_details' },
    {
      key: 'bank_details',
      value: {
        bankName: 'Nepal Investment Mega Bank',
        accountName: 'SubStore Nepal Pvt Ltd',
        accountNumber: '01234567890123',
        branch: 'Kathmandu Main Branch',
      },
    },
    { upsert: true }
  );

  await SiteSetting.findOneAndUpdate(
    { key: 'contact_info' },
    {
      key: 'contact_info',
      value: {
        email: 'support@substorenepal.com',
        phone: '+977 9800000000',
        address: 'Kathmandu, Nepal',
      },
    },
    { upsert: true }
  );
  console.log('Seeded site settings');

  await mongoose.disconnect();
  console.log('Seed complete!');
}

seed().catch(console.error);
