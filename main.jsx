import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
 LayoutDashboard, Package, ArrowDownToLine, ArrowUpFromLine, RefreshCw, BellRing, Truck,
 ChartNoAxesCombined, Users, Settings, Search, Bell, ChevronDown, Plus, Download,
 ArrowUpRight, ArrowDownRight, MoreHorizontal, AlertTriangle, CheckCircle2, Clock3, Boxes,
 ShoppingBasket, ScanBarcode, SlidersHorizontal, FileSpreadsheet, CalendarDays, Menu, X,
 CircleHelp, Command, Filter, Eye, EyeOff, Check, XCircle, ShieldCheck, FileText, Phone, Mail, MapPin, Sparkles,
 User, UserCog, LogOut, Lock, Store, Pencil, RotateCcw, Trash2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import './style.css';

const ownerNav = [
 {section:'RINGKASAN',items:[['Dashboard',LayoutDashboard],['Produk & Varian',Package],['Barang Masuk',ArrowDownToLine],['Barang Keluar',ArrowUpFromLine]]},
 {section:'PENGELOLAAN',items:[['Stock Opname',RefreshCw],['Peringatan Restock',BellRing],['Pemasok',Truck],['Mutasi Stok',Boxes]]},
 {section:'ANALISIS',items:[['Laporan',ChartNoAxesCombined],['Akun Saya',Users]]}
];

const adminNav = [
 {section:'OPERASIONAL',items:[['Produk & Varian',Package],['Barang Masuk',ArrowDownToLine],['Barang Keluar',ArrowUpFromLine]]},
 {section:'GUDANG',items:[['Stock Opname',RefreshCw],['Peringatan Restock',BellRing],['Mutasi Stok',Boxes]]},
 {section:'RINGKASAN',items:[['Laporan',ChartNoAxesCombined],['Akun Saya',Users]]}
];

const adminDemoProfile = {
 name: 'Admin Gudang',
 email: 'admin@hijabsakila.id',
 phone: '',
 storeName: 'Toko Hijab Sakila Kab. Bogor'
};

const instanBergoProduct = {
 sku: 'SKL-BR-IN-BLK',
 name: 'Instan Bergo',
 variant: 'Instan · Hitam',
 material: 'Jersey',
 model: 'Instan',
 color: 'Hitam',
 size: 'All size',
 stock: 20,
 min: 10,
 price: 35000,
 category: 'Instant',
 supplier: 'CV Berkah Textile',
 tone: '#1F2937',
 image: '/instan bergo.jpg'
};

const initialProducts = [
 instanBergoProduct,
 {sku:'SKL-CT-PM-BLK',name:'Ceruty Babydoll',variant:'Pashmina · Hitam',material:'Ceruty',model:'Pashmina',color:'Hitam',size:'180 × 75 cm',stock:8,min:15,price:32000,category:'Premium',supplier:'Hijab Supply Bogor',tone:'#343b3c',image:'/pashmina.jpg'},
 {sku:'SKL-PR-SQ-WHT',name:'Paris Japan',variant:'Segi empat · Putih',material:'Paris',model:'Segi empat',color:'Putih',size:'110 × 110 cm',stock:56,min:20,price:18000,category:'Daily Wear',supplier:'Sakura Hijab',tone:'#f2f0e8'}
];

const productImages = { 'Ceruty Babydoll': '/ceruty babydoll.jpg', Pashmina: '/pashmina.jpg' };
const isSakilaGoName = name => typeof name === 'string' && name.toLowerCase().includes('sakila go');
const isSakilaGoProduct = product => isSakilaGoName(product?.name);
const isSakilaSquareName = name => typeof name === 'string' && name.toLowerCase().includes('sakila square');
const isSakilaSquareProduct = product => isSakilaSquareName(product?.name);
const productImageFor = product => isSakilaSquareProduct(product)
 ? '/segi empat.jpg'
 : isSakilaGoProduct(product)
  ? '/instan bergo.jpg'
  : product.image ?? productImages[product.model] ?? productImages[product.name] ?? '/macam-kerudung.jpg';

const initialSuppliers = [
 {id: 1, name: 'CV Berkah Textile', categories: 'Voal, Jersey', phone: '0812-8800-1221', email: 'supplier@berkahtextile.id', address: 'Jl. Raya Tajur No. 45, Bogor Timur', status: 'Aktif'},
 {id: 2, name: 'Hijab Supply Bogor', categories: 'Ceruty, Voal Premium', phone: '0813-9912-4550', email: 'halo@hijabsupply.id', address: 'Kawasan Industri Sentul Blok B3, Bogor', status: 'Aktif'},
 {id: 3, name: 'Sakura Hijab', categories: 'Paris, Ceruty', phone: '0857-2100-3210', email: 'sakura@supplier.id', address: 'Jl. Pajajaran No. 112, Bogor Tengah', status: 'Aktif'}
];

const initialMutations = [];
const obsoleteSeedMutationKeys = new Set([
 'SKL-VL-SQ-CRM|INV-1024',
 'SKL-CT-PM-BLK|TRX-2810',
 'SKL-JR-IN-OLV|SO-009',
 'SKL-PR-SQ-WHT|TRX-2801',
 'SKL-VL-PM-MOC|INV-1021'
]);

const mutationMatchesActiveProduct = (mutation, products) => {
 if (mutation.sku) return products.some(product => product.sku === mutation.sku);
 const name = String(mutation.product || '').trim().toLowerCase();
 return Boolean(name) && products.some(product => String(product.name || '').trim().toLowerCase() === name);
};

const chartData = [
 {day:'Sen',masuk:42,keluar:28},{day:'Sel',masuk:35,keluar:41},{day:'Rab',masuk:58,keluar:34},
 {day:'Kam',masuk:30,keluar:47},{day:'Jum',masuk:66,keluar:39},{day:'Sab',masuk:48,keluar:55},{day:'Min',masuk:72,keluar:31}
];

const money = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(n);
const localDateKey = date => [
 date.getFullYear(),
 String(date.getMonth() + 1).padStart(2, '0'),
 String(date.getDate()).padStart(2, '0')
].join('-');
const isOnLocalDate = (timestamp, date) => {
 const parsed = new Date(timestamp);
 return !Number.isNaN(parsed.getTime()) && localDateKey(parsed) === localDateKey(date);
};
const openWhatsAppMessage = message => window.open(
 `https://wa.me/6285723163866?text=${encodeURIComponent(message)}`,
 '_blank',
 'noopener,noreferrer'
);

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isUserProfile = value => isRecord(value) && ['name', 'email', 'phone', 'storeName'].every(key => typeof value[key] === 'string');

function useLocalStorageState(key, initialValue, validate) {
 const [value, setValue] = useState(() => {
  try {
   const storedValue = window.localStorage.getItem(key);
   if (storedValue === null) return initialValue;
   const parsedValue = JSON.parse(storedValue);
   return validate(parsedValue) ? parsedValue : initialValue;
  } catch {
   return initialValue;
  }
 });

 useEffect(() => {
  try {
   window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
   console.error(`Unable to save ${key} to localStorage`, error);
  }
 }, [key, value]);

 return [value, setValue];
}

const popularColors = [
 { name: 'Hitam', hex: '#1F2937' },
 { name: 'Putih', hex: '#FFFFFF' },
 { name: 'Cream', hex: '#F5E6D3' },
 { name: 'Mocca', hex: '#A68A73' },
 { name: 'Lilac', hex: '#C8A2C8' },
 { name: 'Dusty Pink', hex: '#DCAE96' },
 { name: 'Sage Green', hex: '#9CAF88' },
 { name: 'Olive', hex: '#6B705C' },
 { name: 'Navy', hex: '#1D3557' },
 { name: 'Maroon', hex: '#800020' }
];

function ColorSwatchField({ id, defaultValue = '', placeholder = 'Contoh: Dusty Rose' }) {
 const [color, setColor] = useState(defaultValue);
 const selectedColor = popularColors.find(item => item.name.toLowerCase() === color.trim().toLowerCase())?.name;

 return (
  <div className="field">
   <label htmlFor={id}>Warna / motif</label>
   <div className="color-field-control">
    <div className="color-swatches" role="group" aria-label="Pilihan warna populer">
     {popularColors.map(({ name, hex }) => {
      const active = selectedColor === name;
      return (
       <button
        key={name}
        type="button"
        className={`color-swatch${active ? ' active' : ''}`}
        style={{ backgroundColor: hex }}
        title={name}
        aria-label={name}
        aria-pressed={active}
        onClick={() => setColor(name)}
       />
      );
     })}
    </div>
    <input id={id} required name="color" value={color} onChange={event => setColor(event.target.value)} placeholder={placeholder} />
   </div>
  </div>
 );
}

function App(){
 const [isLoggedIn, setIsLoggedIn] = useState(false);
 const [role, setRole] = useState('owner');
 const isAdmin = role === 'admin';
 const activeNav = isAdmin ? adminNav : ownerNav;
 const allowedPages = isAdmin
  ? ['Produk & Varian', 'Barang Masuk', 'Barang Keluar', 'Stock Opname', 'Peringatan Restock', 'Mutasi Stok', 'Laporan', 'Akun Saya']
  : ['Dashboard', 'Produk & Varian', 'Barang Masuk', 'Barang Keluar', 'Stock Opname', 'Peringatan Restock', 'Pemasok', 'Mutasi Stok', 'Laporan', 'Akun Saya'];
 const [page, setPage] = useState('Dashboard');
 const [products, setProducts] = useLocalStorageState('sakila-inventory:products', initialProducts, Array.isArray);
 const [suppliers, setSuppliers] = useLocalStorageState('sakila-inventory:suppliers', initialSuppliers, Array.isArray);
 const [mutations, setMutations] = useLocalStorageState('sakila-inventory:mutations', initialMutations, Array.isArray);
 const [restockRequests, setRestockRequests] = useLocalStorageState('sakila-inventory:restock-requests', {}, isRecord);
 const [pendingOpname, setPendingOpname] = useLocalStorageState(
  'sakila-inventory:pending-opname',
  null,
  value => value === null || isRecord(value)
 );
 const [query, setQuery] = useState('');
 const [modal, setModal] = useState('');
 const [mobileNav, setMobileNav] = useState(false);
 const [toast, setToast] = useState('');
 const [filter, setFilter] = useState('Semua');
 const [categoryFilter, setCategoryFilter] = useState('Semua');
 const [detailProduct, setDetailProduct] = useState(null);
 const [editingProduct, setEditingProduct] = useState(null);
 const [detailSupplier, setDetailSupplier] = useState(null);
 const [exportPreview, setExportPreview] = useState(null);
 const [userProfile, setUserProfile] = useLocalStorageState('sakila-inventory:user-profile', {
  name: 'Sakila Putri',
  email: 'sakila@hijabsakila.id',
  phone: '085723163866',
  storeName: 'Toko Hijab Sakila Kab. Bogor'
 }, isUserProfile);
 const [adminProfile, setAdminProfile] = useLocalStorageState('sakila-inventory:admin-profile', adminDemoProfile, isUserProfile);
 const [adminPassword, setAdminPassword] = useLocalStorageState('sakila-inventory:admin-password', 'admin2026', value => typeof value === 'string');
 const [ownerPassword, setOwnerPassword] = useLocalStorageState('sakila-inventory:owner-password', 'sakila2026', value => typeof value === 'string');
 const activeProfile = isAdmin ? adminProfile : userProfile;
 const setActiveProfile = isAdmin ? setAdminProfile : setUserProfile;
 const [profileMenuOpen, setProfileMenuOpen] = useState(false);
 const [storeMenuOpen, setStoreMenuOpen] = useState(false);
 const searchInputRef = useRef(null);
 const profileMenuRef = useRef(null);
 const storeMenuRef = useRef(null);

 useEffect(() => {
  const migrationKey = 'sakila-inventory:migrations:instan-bergo-v2';
  try {
   if (window.localStorage.getItem(migrationKey) === 'done') return;
   setProducts(currentProducts => {
    const hasInstanBergo = currentProducts.some(product => product?.sku === instanBergoProduct.sku);
    return hasInstanBergo
     ? currentProducts.map(product => product?.sku === instanBergoProduct.sku
      ? { ...product, image: instanBergoProduct.image }
      : product)
     : [instanBergoProduct, ...currentProducts];
   });
   window.localStorage.setItem(migrationKey, 'done');
  } catch (error) {
   console.error('Unable to migrate Instan Bergo into localStorage products', error);
  }
 }, []);

 useEffect(() => {
  const migrationKey = 'sakila-inventory:migrations:pashmina-image-v1';
  try {
   if (window.localStorage.getItem(migrationKey) === 'done') return;
   setProducts(currentProducts => currentProducts.map(product => product?.model === 'Pashmina'
    ? { ...product, image: '/pashmina.jpg' }
    : product));
   window.localStorage.setItem(migrationKey, 'done');
  } catch (error) {
   console.error('Unable to migrate Pashmina images into localStorage products', error);
  }
 }, []);

 useEffect(() => {
  const migrationKey = 'sakila-inventory:migrations:sakila-go-image-v1';
  try {
   if (window.localStorage.getItem(migrationKey) === 'done') return;
   setProducts(currentProducts => currentProducts.map(product => isSakilaGoProduct(product)
    ? { ...product, image: '/instan bergo.jpg' }
    : product));
   window.localStorage.setItem(migrationKey, 'done');
  } catch (error) {
   console.error('Unable to migrate Sakila Go images into localStorage products', error);
  }
 }, []);

 useEffect(() => {
  const migrationKey = 'sakila-inventory:migrations:sakila-square-image-v1';
  try {
   if (window.localStorage.getItem(migrationKey) === 'done') return;
   setProducts(currentProducts => currentProducts.map(product => isSakilaSquareProduct(product)
    ? { ...product, image: '/segi empat.jpg' }
    : product));
   window.localStorage.setItem(migrationKey, 'done');
  } catch (error) {
   console.error('Unable to migrate Sakila Square images into localStorage products', error);
  }
 }, []);

 useEffect(() => {
  const migrationKey = 'sakila-inventory:migrations:clean-obsolete-seed-mutations-v1';
  try {
   const removeObsoleteSeeds = window.localStorage.getItem(migrationKey) !== 'done';
   const activeSkus = new Set(products.map(product => product.sku));
   const activeNames = new Set(products.map(product => String(product.name || '').trim().toLowerCase()));
   setMutations(currentMutations => {
    const cleanedMutations = currentMutations.filter(mutation => {
     if (removeObsoleteSeeds && obsoleteSeedMutationKeys.has(`${mutation.sku}|${mutation.ref}`)) return false;
     if (mutation.sku) return activeSkus.has(mutation.sku);
     return activeNames.has(String(mutation.product || '').trim().toLowerCase());
    });
    return cleanedMutations.length === currentMutations.length ? currentMutations : cleanedMutations;
   });
   if (removeObsoleteSeeds) window.localStorage.setItem(migrationKey, 'done');
  } catch (error) {
   console.error('Unable to clean obsolete product mutations', error);
  }
 }, [products]);

 const activeMutations = useMemo(() => mutations.filter(mutation => mutationMatchesActiveProduct(mutation, products)), [mutations, products]);
 const low = useMemo(() => products.filter(p => p.stock <= p.min), [products]);
 const activeLow = useMemo(() => low.filter(p => restockRequests[p.sku]?.status !== 'cancelled'), [low, restockRequests]);

 const filtered = useMemo(() => products.filter(p => {
  const searchStr = (p.name + ' ' + p.sku + ' ' + p.variant + ' ' + p.material + ' ' + p.category + ' ' + p.color + ' ' + p.model).toLowerCase();
  const matchQuery = searchStr.includes(query.toLowerCase());
  const matchStock = filter === 'Semua' || (filter === 'Stok menipis' ? p.stock <= p.min : filter === 'Stok aman' ? p.stock > p.min : true);
  const matchCategory = categoryFilter === 'Semua' || p.category === categoryFilter;
  return matchQuery && matchStock && matchCategory;
 }), [products, query, filter, categoryFilter]);

 const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2800); };
 const deleteProduct = (product) => {
  if (isAdmin) { notify('Admin tidak memiliki izin menghapus produk permanen'); return; }
  if (!window.confirm(`Hapus varian ${product.name} (${product.sku})?`)) return;
  setProducts(currentProducts => currentProducts.filter(item => item.sku !== product.sku));
  notify(`Varian ${product.name} (${product.sku}) berhasil dihapus dari sesi ini`);
 };
 const go = (name) => {
  if (!allowedPages.includes(name)) { notify('Halaman ini hanya tersedia untuk Owner'); return; }
  setPage(name);
  setMobileNav(false);
  setQuery('');
  window.scrollTo({ top: 0, behavior: 'smooth' });
 };
 const resetFilters = () => { setQuery(''); setFilter('Semua'); setCategoryFilter('Semua'); notify('Filter pencarian telah direset'); };

 useEffect(() => {
  const handleKeyDown = (e) => {
   if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (searchInputRef.current) searchInputRef.current.focus();
   }
   if (e.key === 'Escape') {
    setProfileMenuOpen(false);
    setStoreMenuOpen(false);
   }
  };
  const handleClickOutside = (e) => {
   if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
    setProfileMenuOpen(false);
   }
   if (storeMenuRef.current && !storeMenuRef.current.contains(e.target)) {
    setStoreMenuOpen(false);
   }
  };
  window.addEventListener('keydown', handleKeyDown);
  document.addEventListener('mousedown', handleClickOutside);
  return () => {
   window.removeEventListener('keydown', handleKeyDown);
   document.removeEventListener('mousedown', handleClickOutside);
  };
 }, []);

 const addProduct = (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const material = f.get('material')?.toString() || 'Voal';
  const model = f.get('model')?.toString() || 'Segi empat';
  const color = f.get('color')?.toString().trim() || 'Polos';
  const size = f.get('size')?.toString().trim() || '115 × 115 cm';
  const category = f.get('category')?.toString() || 'Daily Wear';
  const supplier = f.get('supplier')?.toString() || 'CV Berkah Textile';
  const stock = Math.max(0, Number(f.get('stock') || 0));
  const min = Math.max(0, Number(f.get('min') || 10));
  const price = Math.max(0, Number(f.get('price') || 0));

  if (!name) { notify('Nama produk wajib diisi'); return; }

  const matPrefix = material.slice(0, 2).toUpperCase();
  const modPrefix = model.slice(0, 2).toUpperCase();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const tones = ['#e8d7bd', '#d4b8b8', '#c9b1a5', '#e4d2cb', '#d7c6b3', '#b7a6c8', '#8b9275', '#f2f0e8'];
  const tone = tones[Math.floor(Math.random() * tones.length)];

  const item = {
   sku: `SKL-${matPrefix}-${modPrefix}-${randomSuffix}`,
   name,
   variant: `${model} · ${color}`,
   material,
   model,
   color,
   size,
   stock,
   min,
   price,
   category,
   supplier,
  tone,
  ...(isSakilaSquareName(name)
   ? { image: '/segi empat.jpg' }
   : isSakilaGoName(name)
    ? { image: '/instan bergo.jpg' }
    : model === 'Pashmina' ? { image: '/pashmina.jpg' } : {})
  };

  setProducts([item, ...products]);
  setModal('');
  notify(`Varian ${item.name} (${item.sku}) berhasil disimpan di localStorage browser`);
 };

 const addSupplier = (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const categories = f.get('categories')?.toString().trim() || 'Kain Kerudung';
  const phone = f.get('phone')?.toString().trim() || '-';
  const email = f.get('email')?.toString().trim() || '-';
  const address = f.get('address')?.toString().trim() || 'Bogor, Jawa Barat';

  if (!name) { notify('Nama pemasok wajib diisi'); return; }

  const newSupplier = {
   id: Date.now(),
   name,
   categories,
   phone,
   email,
   address,
   status: 'Aktif'
  };

  setSuppliers([...suppliers, newSupplier]);
  setModal('');
  notify(`Pemasok "${name}" berhasil ditambahkan di localStorage browser`);
 };

 const recordTransaction = ({ type, sku, qty, ref, note }) => {
  const p = products.find(x => x.sku === sku);
  if (!p) { notify('Varian produk tidak ditemukan'); return false; }
  if (qty <= 0) { notify('Jumlah unit harus lebih dari 0'); return false; }

  if (type === 'out' && qty > p.stock) {
   notify(`Gagal: Jumlah keluar (${qty}) melebihi stok yang ada (${p.stock} unit)`);
   return false;
  }

  const delta = type === 'in' ? qty : -qty;
  const newStock = Math.max(0, p.stock + delta);
  setProducts(products.map(x => x.sku === sku ? { ...x, stock: newStock } : x));

  const now = new Date();
  const timeStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const mutationType = type === 'in' ? 'Barang masuk' : 'Barang keluar';
  const officerName = `${activeProfile.name} (${isAdmin ? 'Admin Gudang' : 'Owner'})`;
  const finalRef = ref || (type === 'in' ? `INV-${Math.floor(1000 + Math.random() * 9000)}` : `TRX-${Math.floor(2000 + Math.random() * 8000)}`);

  const entry = {
   id: Date.now(),
   createdAt: now.toISOString(),
   time: timeStr,
   type: mutationType,
   product: p.name,
   sku: p.sku,
   change: delta,
   officer: officerName,
   ref: finalRef,
   note: note || (type === 'in' ? 'Penerimaan stok dari pemasok' : 'Pengeluaran inventaris')
  };

  setMutations([entry, ...mutations]);
  notify(type === 'in' ? `Barang masuk ${qty} unit dicatat ke mutasi (demo)` : `Barang keluar ${qty} unit dicatat ke mutasi (demo)`);
  return true;
 };

 const applyStockOpnameAdjustment = (counts, officerName = `${activeProfile.name} (${isAdmin ? 'Admin Gudang' : 'Owner'})`) => {
  const now = new Date();
  const timeStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  let adjustedCount = 0;
  const newMutations = [];

  const updatedProducts = products.map(p => {
   const physical = Number(counts[p.sku] ?? p.stock);
   const diff = physical - p.stock;
   if (diff !== 0) {
    adjustedCount++;
    newMutations.push({
     id: Date.now() + Math.random(),
     createdAt: now.toISOString(),
     time: timeStr,
     type: 'Stock opname',
     product: p.name,
     sku: p.sku,
     change: diff,
     officer: officerName,
     ref: `SO-${Math.floor(100 + Math.random() * 900)}`,
     note: `Penyesuaian stok opname (${diff > 0 ? '+' : ''}${diff} unit)`
    });
    return { ...p, stock: physical };
   }
   return p;
  });

  if (adjustedCount === 0) {
   notify('Semua stok fisik telah sesuai dengan stok sistem. Tidak ada adjustment diperlukan.');
   return true;
  }

  setProducts(updatedProducts);
  setMutations([...newMutations, ...mutations]);
  notify(`Penyesuaian berhasil diterapkan untuk ${adjustedCount} varian dan dicatat ke mutasi (demo)`);
  return true;
 };

 const submitStockOpname = (counts) => {
  if (!isAdmin) {
   applyStockOpnameAdjustment(counts);
   return;
  }
  if (pendingOpname) {
   notify('Masih ada hasil stock opname yang menunggu persetujuan Owner');
   return;
  }
  setPendingOpname({
   counts,
   submittedBy: activeProfile.name,
   submittedAt: new Date().toLocaleString('id-ID')
  });
  notify('Hasil stock opname dikirim ke Owner untuk ditinjau (demo)');
 };

 const approvePendingOpname = () => {
  if (isAdmin || !pendingOpname) return;
  applyStockOpnameAdjustment(
   pendingOpname.counts,
   `${pendingOpname.submittedBy} (Admin Gudang; disetujui ${userProfile.name} (Owner))`
  );
  setPendingOpname(null);
 };

 const handleRestockAction = (sku) => {
  if (isAdmin) { notify('Persetujuan restock hanya dapat dilakukan oleh Owner'); return; }
  const currentReq = restockRequests[sku];
  if (!currentReq || currentReq.status === 'suggested' || currentReq.status === 'cancelled') {
   setRestockRequests({
    ...restockRequests,
    [sku]: { status: 'approved', date: 'Hari ini', approvedBy: `${activeProfile.name} (Owner)` }
   });
   notify(`Kebutuhan restock ${sku} disetujui langsung oleh Owner (${activeProfile.name})`);
  } else if (currentReq.status === 'approved') {
   setRestockRequests({
    ...restockRequests,
    [sku]: { status: 'ordered', date: 'Hari ini', approvedBy: `${activeProfile.name} (Owner)` }
   });
   notify(`Surat Pesanan (PO) untuk ${sku} telah diterbitkan ke pemasok (demo)`);
  }
 };

 const handleCancelRestock = (sku, reason = '') => {
  if (isAdmin) { notify('Perubahan status restock hanya dapat dilakukan oleh Owner'); return; }
  const target = products.find(p => p.sku === sku);
  const pName = target ? target.name : sku;
  setRestockRequests({
   ...restockRequests,
   [sku]: {
    status: 'cancelled',
    date: 'Hari ini',
    approvedBy: `${activeProfile.name} (Owner)`,
    cancelReason: reason || 'Dibatalkan oleh Owner'
   }
  });
  notify(`Restock varian ${pName} (${sku}) berhasil dibatalkan`);
 };

 const handleRestoreRestock = (sku) => {
  if (isAdmin) { notify('Perubahan status restock hanya dapat dilakukan oleh Owner'); return; }
  const target = products.find(p => p.sku === sku);
  const pName = target ? target.name : sku;
  setRestockRequests({
   ...restockRequests,
   [sku]: {
    status: 'suggested',
    date: 'Hari ini'
   }
  });
  notify(`Status restock ${pName} (${sku}) dikembalikan ke antrean usulan`);
 };

 const updateProduct = (e) => {
  if (isAdmin) { notify('Admin hanya dapat melihat dan menambah produk'); return; }
  e.preventDefault();
  if (!editingProduct) return;
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const category = f.get('category')?.toString() || editingProduct.category;
  const material = f.get('material')?.toString() || editingProduct.material;
  const model = f.get('model')?.toString() || editingProduct.model;
  const color = f.get('color')?.toString().trim() || editingProduct.color;
  const size = f.get('size')?.toString().trim() || editingProduct.size;
  const supplier = f.get('supplier')?.toString() || editingProduct.supplier;
  const stock = Math.max(0, Number(f.get('stock') || 0));
  const min = Math.max(0, Number(f.get('min') || 10));
  const price = Math.max(0, Number(f.get('price') || 0));

  if (!name) { notify('Nama produk tidak boleh kosong'); return; }

  const updated = products.map(p => {
   if (p.sku === editingProduct.sku) {
    return {
     ...p,
     name,
     variant: `${model} · ${color}`,
     material,
     model,
     color,
     size,
     stock,
     min,
     price,
     category,
     supplier,
      image: isSakilaSquareName(name)
      ? '/segi empat.jpg'
      : isSakilaGoName(name)
       ? '/instan bergo.jpg'
       : model === 'Pashmina'
        ? '/pashmina.jpg'
        : ['/instan bergo.jpg', '/pashmina.jpg', '/segi empat.jpg'].includes(p.image) ? undefined : p.image
    };
   }
   return p;
  });

  setProducts(updated);
  setEditingProduct(null);
  setModal('');
  notify(`Data varian produk ${name} (${editingProduct.sku}) berhasil disimpan!`);
 };

 // Login and role checks in this prototype are local simulations, not security controls.
 if (!isLoggedIn) {
  const isToastError = toast.includes('tidak') || toast.includes('Gagal');
  const isToastSuccess = toast.includes('sesuai') || toast.includes('berhasil') || toast.includes('Selamat');
  return (
   <>
    <LoginPage
     onLogin={(selectedRole) => {
      setRole(selectedRole);
      setIsLoggedIn(true);
      setPage(selectedRole === 'admin' ? 'Produk & Varian' : 'Dashboard');
      const signedInProfile = selectedRole === 'admin' ? adminProfile : userProfile;
      notify(`Selamat datang, ${signedInProfile.name} (${selectedRole === 'admin' ? 'Admin Gudang' : 'Owner'})!`);
     }}
     userProfile={userProfile}
     adminProfile={adminProfile}
     adminPassword={adminPassword}
     ownerPassword={ownerPassword}
     notify={notify}
    />
    {toast && (
     <div className={`toast ${isToastError ? 'toast-error' : isToastSuccess ? 'toast-success' : ''}`}>
      {isToastError ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
      {toast}
     </div>
    )}
   </>
  );
 }

 return (
  <div className="app-shell">
   <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
    <div className="brand">
     <div className="brand-mark"><span></span><span></span><span></span></div>
     <div><div className="brand-name">sakila<span>.</span></div><div className="brand-sub">INVENTORY SYSTEM</div></div>
     <button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18} /></button>
    </div>
    {/* Interactive Store Switcher Popover */}
    <div className="store-switcher-wrapper" ref={storeMenuRef}>
     <button
      type="button"
      className={`store-switch-trigger ${storeMenuOpen ? 'open' : ''}`}
      onClick={() => setStoreMenuOpen(!storeMenuOpen)}
      aria-haspopup="dialog"
      aria-expanded={storeMenuOpen}
      aria-label="Pilih cabang toko inventaris"
     >
      <div className="store-icon">HS</div>
      <div className="store-text">
       <strong>Toko Hijab Sakila</strong>
       <small>Kab. Bogor, Jawa Barat</small>
      </div>
      <ChevronDown size={15} className={`store-chevron ${storeMenuOpen ? 'rotate' : ''}`} />
     </button>

     {storeMenuOpen && (
      <div className="store-popover" role="dialog" aria-label="Daftar Cabang Toko">
       <div className="store-popover-header">
        <span className="store-popover-label">CABANG TOKO</span>
        <span className="store-mode-pill">Single-Tenant</span>
       </div>

       <div className="store-list">
        <button
         type="button"
         className="store-item active"
         onClick={() => {
          notify('Cabang aktif: Toko Hijab Sakila - Kab. Bogor');
          setStoreMenuOpen(false);
         }}
         title="Cabang aktif saat ini: Toko Hijab Sakila - Kab. Bogor"
        >
         <div className="store-item-icon-box active">
          <Store size={15} />
         </div>
         <div className="store-item-body">
          <div className="store-item-title">Toko Hijab Sakila - Kab. Bogor</div>
          <div className="store-item-sub">Cabang Utama · Pusat Distribusi</div>
         </div>
         <span className="store-status-badge">
          <Check size={12} strokeWidth={2.5} />
          <span>Aktif</span>
         </span>
        </button>
       </div>

       <div className="store-popover-divider"></div>

       <div className="store-disabled-wrapper">
        <button
         type="button"
         className="store-item disabled"
         aria-disabled="true"
         title="Saat ini sistem berjalan dalam mode Single-Tenant / 1 Cabang"
         onClick={() => notify('Info: Saat ini sistem berjalan dalam mode Single-Tenant / 1 Cabang')}
        >
         <div className="store-item-icon-box disabled">
          <Plus size={14} />
         </div>
         <div className="store-item-body">
          <div className="store-item-title">+ Tambah Cabang (Fitur Multi-Store)</div>
          <div className="store-item-sub">
           <Lock size={10} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '3px' }} />
           Mode Single-Tenant / 1 Cabang
          </div>
         </div>
        </button>
        <div className="store-tooltip-box" role="tooltip">
         Saat ini sistem berjalan dalam mode Single-Tenant / 1 Cabang
        </div>
       </div>
      </div>
     )}
    </div>
    <nav>
     {activeNav.map(group => (
      <div className="nav-group" key={group.section}>
       <div className="nav-label">{group.section}</div>
       {group.items.map(([name, Icon]) => (
        <button key={name} onClick={() => go(name)} className={`nav-item ${page === name ? 'active' : ''}`}>
         <Icon size={18} strokeWidth={1.8} />
         <span>{name}</span>
         {name === 'Peringatan Restock' && <span className="nav-count">{activeLow.length}</span>}
        </button>
       ))}
      </div>
     ))}
    </nav>
    <div className="sidebar-bottom">
     <div className="help-card">
      <div className="help-icon"><CircleHelp size={17} /></div>
      <div>
       <strong>Butuh bantuan?</strong>
       <p>Panduan penggunaan aplikasi</p>
       <button onClick={() => notify('Panduan operasional Toko Hijab Sakila siap disajikan')}>Lihat panduan <ArrowUpRight size={13} /></button>
      </div>
     </div>
     <button className="nav-item" onClick={() => notify(`Pengaturan sistem: Mode akses ${isAdmin ? 'Admin Gudang' : 'Owner'} (demo)`)}>
      <Settings size={18} /><span>Pengaturan</span>
     </button>
     <div className="sidebar-version">SAKILA INVENTORY <span>v0.1.0 · {isAdmin ? 'ADMIN ACCESS' : 'OWNER ACCESS'}</span></div>
    </div>
   </aside>

   {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)}></div>}

   <main className="main-area">
    <header className="topbar">
     <div className="topbar-left">
      <button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20} /></button>
      <div className="breadcrumbs">Workspace <span>/</span> <strong>{page}</strong></div>
     </div>
     <div className="topbar-actions">
      <div className="global-search" onClick={() => { if (page !== 'Produk & Varian') go('Produk & Varian'); }}>
       <Search size={16} />
       <input
        ref={searchInputRef}
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Cari produk, SKU, varian..."
       />
       <kbd>⌘ K</kbd>
      </div>
      <button className="icon-btn notification-btn" onClick={() => go('Peringatan Restock')} aria-label="Notifikasi">
       <Bell size={18} />{activeLow.length > 0 && <i />}
      </button>
      <div className="top-divider"></div>

      {/* Profile Trigger & Dropdown Menu */}
      <div className="profile-wrapper" ref={profileMenuRef}>
       <button
        className={`profile-trigger ${profileMenuOpen ? 'active' : ''}`}
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        aria-label="Menu profil pengguna"
        aria-expanded={profileMenuOpen}
        title="Klik untuk membuka menu profil & logout"
       >
        <div className="avatar">{activeProfile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
        <div className="profile-info">
         <strong>{activeProfile.name}</strong>
         <small>{isAdmin ? 'Admin / Staf Gudang' : 'Owner (Pemilik)'}</small>
        </div>
        <ChevronDown
         size={15}
         style={{
          transform: profileMenuOpen ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.18s ease'
         }}
        />
       </button>

       {profileMenuOpen && (
        <div className="profile-dropdown">
         <div className="profile-dropdown-header">
          <div className="avatar">{activeProfile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
           <div className="profile-dropdown-name">{activeProfile.name}</div>
           <div className="profile-dropdown-email">{activeProfile.email}</div>
          </div>
         </div>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           setModal('edit_profile');
          }}
         >
          <UserCog size={15} />
          <span>Edit Profil Saya</span>
         </button>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           go('Akun Saya');
          }}
         >
          <ShieldCheck size={15} />
          <span>Profil & Wewenang Saya</span>
         </button>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           setModal('change_password');
          }}
         >
          <Lock size={15} />
          <span>Ubah kata sandi</span>
         </button>

         <div className="dropdown-divider"></div>

         <button
          className="profile-dropdown-item danger"
          onClick={() => {
           setProfileMenuOpen(false);
           setModal('logout_confirm');
          }}
         >
          <LogOut size={15} />
          <span>Logout (Keluar Sistem)</span>
         </button>
        </div>
       )}
      </div>
     </div>
    </header>

    <div className="page-content">
     {page === 'Dashboard' && (
      <Dashboard
       products={products}
       low={low}
       go={go}
       notify={notify}
       setDetailProduct={setDetailProduct}
       setEditingProduct={setEditingProduct}
       setModal={setModal}
      />
     )}
     {page === 'Produk & Varian' && (
      <Products
       products={filtered}
       query={query}
       setQuery={setQuery}
       filter={filter}
       setFilter={setFilter}
       categoryFilter={categoryFilter}
       setCategoryFilter={setCategoryFilter}
       resetFilters={resetFilters}
       setModal={setModal}
       setDetailProduct={setDetailProduct}
       setEditingProduct={setEditingProduct}
       canEditProducts={!isAdmin}
       onDeleteProduct={isAdmin ? undefined : deleteProduct}
      />
     )}
     {page === 'Barang Masuk' && <StockPage type="in" products={products} recordTransaction={recordTransaction} notify={notify} go={go} />}
     {page === 'Barang Keluar' && <StockPage type="out" products={products} recordTransaction={recordTransaction} notify={notify} go={go} />}
     {page === 'Stock Opname' && (
      <StockOpname
       products={products}
       role={role}
       pendingSubmission={pendingOpname}
       onSubmitCounts={submitStockOpname}
       onApproveSubmission={approvePendingOpname}
       notify={notify}
      />
     )}
     {page === 'Peringatan Restock' && (
      <Restock
       products={products}
       low={low}
       restockRequests={restockRequests}
       onRestockAction={handleRestockAction}
       onCancelRestock={handleCancelRestock}
       onRestoreRestock={handleRestoreRestock}
       readOnly={isAdmin}
       notify={notify}
      />
     )}
     {page === 'Pemasok' && !isAdmin && <Suppliers suppliers={suppliers} products={products} setModal={setModal} setDetailSupplier={setDetailSupplier} notify={notify} />}
    {page === 'Mutasi Stok' && <Mutations mutations={activeMutations} notify={notify} />}
     {page === 'Laporan' && <Reports products={products} mutations={activeMutations} role={role} activeProfile={activeProfile} setExportPreview={setExportPreview} notify={notify} />}
     {page === 'Akun Saya' && isAdmin
      ? <AdminAccountPage profile={activeProfile} onEditProfile={() => setModal('edit_profile')} onChangePassword={() => setModal('change_password')} onLogout={() => setModal('logout_confirm')} />
      : page === 'Akun Saya' && <OwnerAccountPage userProfile={userProfile} setModal={setModal} onLogout={() => setModal('logout_confirm')} notify={notify} />
     }
    </div>

    <footer className="footer">
     <span>© 2026 Sakila Inventory System · Toko Hijab Sakila Kab. Bogor</span>
     <span><i></i> Akses {isAdmin ? 'Admin/Staf Gudang' : `Owner (${userProfile.name})`}</span>
    </footer>
   </main>

   {/* Modal Tambah Produk Baru */}
   {modal === 'product' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form className="modal" onSubmit={addProduct} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">MASTER DATA</span>
        <h2>Tambah varian baru</h2>
        <p>Lengkapi informasi varian kerudung untuk dicatat ke inventaris lokal.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama produk
        <input required name="name" placeholder="Contoh: Voal Premium Silk" />
       </label>
       <label className="field">
        Kategori
        <select name="category">
         <option>Daily Wear</option>
         <option>Premium</option>
         <option>Instant</option>
        </select>
       </label>
       <label className="field">
        Model kerudung
        <select name="model">
         <option>Segi empat</option>
         <option>Pashmina</option>
         <option>Instan</option>
        </select>
       </label>
      <ColorSwatchField id="new-product-color" />
       <label className="field">
        Ukuran dimensi
        <input name="size" placeholder="115 × 115 cm" defaultValue="115 × 115 cm" />
       </label>
       <label className="field">
        Pemasok utama
        <select name="supplier">
         {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
       </label>
       <label className="field">
        Stok awal (unit)
        <input type="number" min="0" name="stock" defaultValue="20" />
       </label>
       <label className="field">
        Batas minimum (Safety Stock)
        <input type="number" min="0" name="min" defaultValue="10" />
       </label>
      <label className="field">
        Harga satuan (Rp)
        <input type="number" min="0" name="price" placeholder="28000" defaultValue="28000" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Plus size={16} /> Simpan produk</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Tambah Pemasok Baru */}
   {modal === 'edit_product' && editingProduct && (
    <div className="modal-backdrop" onClick={() => { setModal(''); setEditingProduct(null); }}>
     <form className="modal" onSubmit={updateProduct} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">EDIT MASTER DATA</span>
        <h2>Edit varian produk</h2>
        <p>Perbarui informasi spesifikasi atau batas safety stock untuk SKU: <code>{editingProduct.sku}</code></p>
       </div>
       <button type="button" className="icon-btn" onClick={() => { setModal(''); setEditingProduct(null); }}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama produk
        <input required name="name" defaultValue={editingProduct.name} placeholder="Nama produk kerudung" />
       </label>
       <label className="field">
        Kategori
        <select name="category" defaultValue={editingProduct.category}>
         <option value="Daily Wear">Daily Wear</option>
         <option value="Premium">Premium</option>
         <option value="Instant">Instant</option>
        </select>
       </label>
       <label className="field">
        Model kerudung
        <select name="model" defaultValue={editingProduct.model}>
         <option value="Segi empat">Segi empat</option>
         <option value="Pashmina">Pashmina</option>
         <option value="Instan">Instan</option>
        </select>
       </label>
      <ColorSwatchField id="edit-product-color" defaultValue={editingProduct.color} />
       <label className="field">
        Ukuran dimensi
        <input name="size" defaultValue={editingProduct.size} placeholder="115 × 115 cm" />
       </label>
       <label className="field">
        Pemasok utama
        <select name="supplier" defaultValue={editingProduct.supplier}>
         {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
       </label>
       <label className="field">
        Stok saat ini (unit)
        <input type="number" min="0" name="stock" defaultValue={editingProduct.stock} />
       </label>
       <label className="field">
        Batas minimum (Safety Stock)
        <input type="number" min="0" name="min" defaultValue={editingProduct.min} />
       </label>
      <label className="field">
        Harga satuan (Rp)
        <input type="number" min="0" name="price" defaultValue={editingProduct.price} placeholder="28000" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => { setModal(''); setEditingProduct(null); }}>Batal</button>
       <button className="btn btn-primary" type="submit"><Check size={16} /> Simpan perubahan</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Tambah Pemasok Baru */}
   {modal === 'supplier' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form className="modal" onSubmit={addSupplier} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">DIREKTORI REKANAN</span>
        <h2>Tambah pemasok baru</h2>
        <p>Lengkapi profil rekanan pemasok bahan kerudung.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama pemasok / perusahaan
        <input required name="name" placeholder="Contoh: CV Makmur Tekstil Bogor" />
       </label>
       <label className="field full">
        Komoditas bahan yang dipasok
        <input name="categories" placeholder="Contoh: Voal Ultrafine, Ceruty" />
       </label>
       <label className="field">
        Nomor kontak / WhatsApp
        <input name="phone" placeholder="0812-xxxx-xxxx" defaultValue="0812-8921-3344" />
       </label>
       <label className="field">
        Alamat email
        <input type="email" name="email" placeholder="kontak@pemasok.id" defaultValue="sales@pemasok.id" />
       </label>
       <label className="field full">
        Alamat gudang / kantor
        <textarea name="address" rows="2" placeholder="Jl. Raya Tajur, Bogor..." defaultValue="Kawasan Industri Bogor, Jawa Barat"></textarea>
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Plus size={16} /> Simpan pemasok</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Detail Produk Varian */}
   {detailProduct && (
    <div className="modal-backdrop" onClick={() => setDetailProduct(null)}>
     <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">DETAIL MASTER PRODUK</span>
        <h2>{detailProduct.name}</h2>
        <p>{detailProduct.variant}</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setDetailProduct(null)}><X size={18} /></button>
      </div>
      <div className="detail-hero">
      <div className="product-thumb large"><img src={productImageFor(detailProduct)} alt={detailProduct.name} className="w-full h-full object-cover rounded-lg" /></div>
       <div className="detail-hero-info">
        <h3>{detailProduct.name}</h3>
        <p>{detailProduct.variant} — {detailProduct.size}</p>
        <div className="detail-badges">
         <span className="category-pill">{detailProduct.category}</span>
         <Status stock={detailProduct.stock} min={detailProduct.min} />
        </div>
       </div>
       <div className="barcode-box">
        <div className="barcode-lines">
         <span style={{ width: '2px' }}></span><span style={{ width: '3px' }}></span><span style={{ width: '1px' }}></span>
         <span style={{ width: '4px' }}></span><span style={{ width: '2px' }}></span><span style={{ width: '3px' }}></span>
         <span style={{ width: '2px' }}></span><span style={{ width: '1px' }}></span><span style={{ width: '3px' }}></span>
        </div>
        <code>{detailProduct.sku}</code>
       </div>
      </div>
      <div className="detail-specs">
       <div className="spec-item"><small>Jenis Bahan</small><strong>{detailProduct.material}</strong></div>
       <div className="spec-item"><small>Model Kerudung</small><strong>{detailProduct.model}</strong></div>
       <div className="spec-item"><small>Warna / Motif</small><strong>{detailProduct.color}</strong></div>
       <div className="spec-item"><small>Ukuran Dimensi</small><strong>{detailProduct.size}</strong></div>
       <div className="spec-item"><small>Pemasok Utama</small><strong>{detailProduct.supplier}</strong></div>
       <div className="spec-item"><small>Harga Satuan</small><strong>{money(detailProduct.price)}</strong></div>
       <div className="spec-item">
        <small>Stok On-Hand</small>
        <strong className={detailProduct.stock <= detailProduct.min ? 'negative' : 'positive'}>{detailProduct.stock} unit</strong>
       </div>
       <div className="spec-item"><small>Safety Stock</small><strong>{detailProduct.min} unit</strong></div>
       <div className="spec-item">
        <small>Status Kritis</small>
        <strong>{detailProduct.stock <= detailProduct.min ? 'Perlu Restock Segera' : 'Persediaan Aman'}</strong>
       </div>
       <div className="spec-item"><small>Estimasi Nilai Persediaan</small><strong>{money(detailProduct.stock * detailProduct.price)}</strong></div>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setDetailProduct(null)}>Tutup</button>
       {!isAdmin && <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
         const p = detailProduct;
         setDetailProduct(null);
         setEditingProduct(p);
         setModal('edit_product');
        }}
       >
        <Pencil size={14} /> Edit varian
       </button>}
       <button className="btn btn-primary" onClick={() => {
        const sku = detailProduct.sku;
        setDetailProduct(null);
        go('Barang Masuk');
        notify(`Beralih ke pencatatan transaksi untuk ${sku}`);
       }}>
        <ArrowDownToLine size={15} /> Catat barang masuk
       </button>
      </div>
     </div>
    </div>
   )}

   {/* Modal Detail Pemasok */}
   {detailSupplier && (
    <div className="modal-backdrop" onClick={() => setDetailSupplier(null)}>
     <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">PROFIL PEMASOK</span>
        <h2>{detailSupplier.name}</h2>
        <p>Informasi kemitraan pengadaan bahan kerudung.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setDetailSupplier(null)}><X size={18} /></button>
      </div>
      <div className="supplier-products">
       <small>Spesialisasi Bahan</small>
       <span>{detailSupplier.categories}</span>
      </div>
      <div className="supplier-meta"><Phone size={15} /> <strong>{detailSupplier.phone}</strong></div>
      <div className="supplier-meta"><Mail size={15} /> <strong>{detailSupplier.email}</strong></div>
      <div className="supplier-meta"><MapPin size={15} /> <span>{detailSupplier.address}</span></div>
      <div className="supplier-addr">
       <strong>Varian yang dipasok oleh rekanan ini:</strong>
       <ul style={{ paddingLeft: '18px', margin: '8px 0 0' }}>
        {products.filter(p => p.supplier === detailSupplier.name).map(p => (
         <li key={p.sku} style={{ margin: '4px 0' }}>{p.name} — {p.variant} ({p.stock} unit)</li>
        ))}
        {products.filter(p => p.supplier === detailSupplier.name).length === 0 && (
         <li className="muted">Belum ada varian produk aktif yang dikaitkan.</li>
        )}
       </ul>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary full-btn" onClick={() => setDetailSupplier(null)}>Tutup pratinjau</button>
      </div>
     </div>
    </div>
   )}

   {/* Modal Pratinjau Ekspor Demo */}
   {exportPreview && (
    <div className="modal-backdrop" onClick={() => setExportPreview(null)}>
     <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">PRATINJAU DOKUMEN CETAK</span>
        <h2>{exportPreview.title}</h2>
        <p>Format demo: {exportPreview.format} · Dihasilkan otomatis oleh sistem.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setExportPreview(null)}><X size={18} /></button>
      </div>
      <div className="export-modal-preview">
       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div><strong>Toko Hijab Sakila Kab. Bogor</strong><br /><small className="muted">Laporan Persediaan & Mutasi Stok</small></div>
        <div style={{ textAlign: 'right' }}><strong>Tanggal: 23 Okt 2026</strong><br /><small className="muted">Petugas: {activeProfile.name} ({isAdmin ? 'Admin Gudang' : 'Owner'})</small></div>
       </div>
       <table className="export-preview-table">
        <thead>
         <tr>
          <th>SKU</th>
          <th>PRODUK</th>
          <th>STOK</th>
          <th>SAFETY</th>
          <th>STATUS</th>
         </tr>
        </thead>
        <tbody>
         {products.slice(0, 5).map(p => (
          <tr key={p.sku}>
           <td><code>{p.sku}</code></td>
           <td>{p.name} - {p.variant}</td>
           <td>{p.stock} unit</td>
           <td>{p.min} unit</td>
           <td>{p.stock <= p.min ? 'Menipis' : 'Aman'}</td>
          </tr>
         ))}
        </tbody>
       </table>
      </div>
      <div className="info-note">
       <AlertTriangle size={16} />
       <span>Pemberitahuan: Ekspor PDF/XLSX komprehensif dengan tanda tangan digital dan template resmi akan diaktifkan setelah integrasi backend Laravel tersedia.</span>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setExportPreview(null)}>Tutup</button>
       <button className="btn btn-primary" onClick={() => {
        setExportPreview(null);
        notify(`Dokumen ${exportPreview.title} disiapkan dalam antrean unduhan (demo)`);
       }}>
        <Download size={15} /> Unduh demo
       </button>
      </div>
     </div>
    </div>
   )}

   {/* Modal Edit Profil Pengguna */}
   {modal === 'edit_profile' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form
      className="modal"
      onSubmit={(e) => {
       e.preventDefault();
       const f = new FormData(e.currentTarget);
       const name = f.get('name')?.toString().trim();
       const email = f.get('email')?.toString().trim();
       const phone = f.get('phone')?.toString().trim();
       const storeName = f.get('storeName')?.toString().trim();
       if (!name) { notify('Nama lengkap tidak boleh kosong'); return; }
       setActiveProfile({ ...activeProfile, name, email, phone, storeName });
       setModal('');
      notify(`Profil pengguna "${name}" berhasil diperbarui di localStorage browser`);
      }}
      onClick={e => e.stopPropagation()}
     >
      <div className="modal-head">
       <div>
        <span className="eyebrow">AKUN PENGGUNA</span>
        <h2>Edit profil {isAdmin ? 'Admin Gudang' : 'Owner'}</h2>
        <p>Perbarui identitas profil untuk sesi aktif sistem inventaris.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama lengkap
        <input required name="name" defaultValue={activeProfile.name} placeholder="Nama lengkap" />
       </label>
       <label className="field full">
        Alamat email
        <input required type="email" name="email" defaultValue={activeProfile.email} placeholder="nama@hijabsakila.id" />
       </label>
       <label className="field">
        Nomor telepon / WA
        <input name="phone" defaultValue={activeProfile.phone} placeholder="0812-xxxx-xxxx" />
       </label>
       <label className="field">
        Peran sistem
        <input readOnly value={isAdmin ? 'Admin / Staf Gudang' : 'Owner (Pemilik Toko)'} style={{ background: '#FAF0F2', color: '#7D4D56' }} />
       </label>
       <label className="field full">
        Nama toko / unit usaha
        <input name="storeName" defaultValue={activeProfile.storeName} placeholder="Toko Hijab Sakila" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Check size={16} /> Simpan perubahan</button>
      </div>
     </form>
    </div>
   )}

   {modal === 'change_password' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form
      className="modal"
      onSubmit={e => {
       e.preventDefault();
       const form = new FormData(e.currentTarget);
       const currentPassword = form.get('currentPassword')?.toString() || '';
       const newPassword = form.get('newPassword')?.toString() || '';
       const confirmation = form.get('confirmation')?.toString() || '';
       const expectedPassword = isAdmin ? adminPassword : ownerPassword;
       if (currentPassword !== expectedPassword) { notify('Kata sandi saat ini tidak sesuai'); return; }
       if (newPassword.length < 8) { notify('Kata sandi baru minimal 8 karakter'); return; }
       if (newPassword !== confirmation) { notify('Konfirmasi kata sandi baru tidak sama'); return; }
       if (isAdmin) setAdminPassword(newPassword);
       else setOwnerPassword(newPassword);
       setModal('');
       notify('Kata sandi diperbarui pada penyimpanan lokal demo');
      }}
      onClick={e => e.stopPropagation()}
     >
      <div className="modal-head">
       <div>
        <span className="eyebrow">KEAMANAN AKUN · SIMULASI</span>
        <h2>Ubah kata sandi</h2>
        <p>Data kredensial pada prototype ini hanya tersimpan di browser dan bukan keamanan produksi.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">Kata sandi saat ini
        <input required type="password" name="currentPassword" autoComplete="current-password" />
       </label>
       <label className="field full">Kata sandi baru
        <input required type="password" name="newPassword" minLength="8" autoComplete="new-password" />
       </label>
       <label className="field full">Ulangi kata sandi baru
        <input required type="password" name="confirmation" minLength="8" autoComplete="new-password" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Lock size={15} /> Simpan kata sandi</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Konfirmasi Logout */}
   {modal === 'logout_confirm' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow" style={{ color: '#D47B6A' }}>KEAMANAN SESI</span>
        <h2>Keluar dari sistem?</h2>
        <p>Apakah Anda yakin ingin mengakhiri sesi kerja inventaris?</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="info-note" style={{ background: '#FFF0ED', color: '#B55A48', borderColor: '#F5D6DA' }}>
       <AlertTriangle size={16} />
       <span>
        Anda akan diarahkan kembali ke halaman login. Data produk dan perubahan tetap tersimpan di localStorage browser ini.
       </span>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button
        className="btn btn-primary"
        style={{ background: '#D47B6A', borderColor: '#D47B6A' }}
        onClick={() => {
         setModal('');
         setIsLoggedIn(false);
         notify('Anda telah logout dari sistem. Silakan masuk kembali jika diperlukan.');
        }}
       >
        <LogOut size={15} /> Ya, keluar sistem
       </button>
      </div>
     </div>
    </div>
   )}

   {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
  </div>
 );
}

function LoginPage({ onLogin, userProfile, adminProfile, ownerPassword, adminPassword, notify }) {
 const [selectedRole, setSelectedRole] = useState('owner');
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [remember, setRemember] = useState(true);
 const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

 const handleSubmit = (e) => {
  e.preventDefault();
  const profile = selectedRole === 'admin' ? adminProfile : userProfile;
  const expectedEmail = profile.email || (selectedRole === 'admin' ? adminDemoProfile.email : 'sakila@hijabsakila.id');
  if (email.trim().toLowerCase() !== expectedEmail.toLowerCase()) {
   const message = selectedRole === 'admin' ? 'Email akun Admin tidak terdaftar' : 'Email akun pemilik tidak terdaftar';
   setFeedback({ type: 'error', text: message });
   if (notify) notify(message);
   return;
  }
  const expectedPassword = selectedRole === 'admin' ? adminPassword : ownerPassword;
  if (password === expectedPassword) {
   setFeedback({ type: 'success', text: 'password sesuai' });
   if (notify) notify('password sesuai');
   setTimeout(() => {
    onLogin(selectedRole);
   }, 500);
  } else {
   setFeedback({ type: 'error', text: 'password tidak sesuai' });
   if (notify) notify('password tidak sesuai');
  }
 };

 return (
  <div className="login-screen">
   {/* Background Gambar Kerudung (Kiri) & Orang Pakai Kerudung (Kanan) */}
   <div className="login-bg-split">
    <div className="login-bg-pane bg-kerudung" style={{ backgroundImage: "url('/macam-kerudung.jpg')" }}></div>
    <div className="login-bg-pane bg-model" style={{ backgroundImage: "url('/bg-hijab.jpg')" }}></div>
    <div className="login-bg-overlay"></div>
   </div>

   <div className="login-blob-1"></div>
   <div className="login-blob-2"></div>

   {/* Form Masuk ke Sistem Bersih Tepat di Tengah */}
   <div className="login-card">
    <div className="login-header">
     <div className="login-brand">
      <div className="brand-mark">
       <span></span><span></span><span></span>
      </div>
      <div>
       <div className="brand-name" style={{ textAlign: 'left' }}>sakila<span>.</span></div>
       <div className="brand-sub" style={{ textAlign: 'left' }}>INVENTORY SYSTEM</div>
      </div>
     </div>
     <h1 className="login-title">Masuk ke Sistem</h1>
     <p className="login-subtitle">
      Sistem Informasi Manajemen Persediaan Kerudung Toko Hijab Sakila Kab. Bogor
     </p>
     <div className="login-badge">
      <ShieldCheck size={13} />
      <span>Akses Owner & Admin Gudang</span>
     </div>
    </div>

    <form className="login-form" onSubmit={handleSubmit} autoComplete="off">
     <label className="field">
      Masuk sebagai
      <select
       value={selectedRole}
       onChange={e => {
        const nextRole = e.target.value;
        setSelectedRole(nextRole);
        setEmail('');
        setPassword('');
        setFeedback(null);
       }}
      >
       <option value="owner">Owner (Pemilik)</option>
       <option value="admin">Admin / Staf Gudang</option>
      </select>
     </label>
     <label className="field">
      Email Akun {selectedRole === 'admin' ? 'Admin' : 'Pemilik'}
      <input
       type="email"
       required
       autoComplete="off"
       value={email}
       onChange={e => {
        setEmail(e.target.value);
        if (feedback) setFeedback(null);
       }}
       placeholder={`Masukkan email akun ${selectedRole === 'admin' ? 'Admin' : 'pemilik'}`}
      />
     </label>
     <label className="field">
      Kata Sandi
      <div className="password-input-wrap">
       <input
        type={showPassword ? 'text' : 'password'}
        required
       autoComplete="new-password"
        value={password}
        onChange={e => {
         setPassword(e.target.value);
         if (feedback) setFeedback(null);
        }}
        placeholder="Masukkan kata sandi"
        className={feedback?.type === 'error' ? 'input-error' : feedback?.type === 'success' ? 'input-success' : ''}
       />
       <button
        type="button"
        className="password-toggle-btn"
        onClick={() => setShowPassword(!showPassword)}
        tabIndex={-1}
        title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
       >
        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
       </button>
      </div>
      {feedback && (
       <div className={`auth-feedback-inline ${feedback.type}`}>
        {feedback.type === 'success' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
        <span>{feedback.text}</span>
       </div>
      )}
     </label>

     <div className="login-extra">
      <label className="login-remember">
       <input
        type="checkbox"
        checked={remember}
        onChange={e => setRemember(e.target.checked)}
       />
       <span>Ingat saya di perangkat ini</span>
      </label>
      <span className="muted" style={{ fontSize: '10px' }}>Toko Hijab Sakila</span>
     </div>

     <button className="btn btn-primary full-btn" type="submit" style={{ height: '42px', fontSize: '12px' }}>
      <Check size={16} /> Masuk ke Sistem
     </button>
    </form>

    <div className="login-footer-text">
     <span>© 2026 Toko Hijab Sakila · Akses peran prototype (bukan autentikasi produksi)</span>
    </div>
   </div>
  </div>
 );
}

function PageHeading({ eyebrow, title, desc, action, icon: Icon = Plus, onAction, beforeAction }) {
 return (
  <div className="page-heading">
   <div>
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>
    <p>{desc}</p>
   </div>
  {(beforeAction || action) && (
   <div className="page-heading-actions">
    {beforeAction}
    {action && (
    <button className="btn btn-primary" onClick={onAction}>
     {Icon && <Icon size={16} />} {action}
    </button>
    )}
   </div>
  )}
  </div>
 );
}

function Stat({ label, value, sub, icon: Icon, tone = 'teal', trend }) {
 return (
  <div className="stat-card">
   <div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></div>
   <div className="stat-label">{label}</div>
   <div className="stat-value">{value}</div>
   <div className="stat-foot">
    {trend && <span className={`trend ${trend.startsWith('-') ? 'down' : ''}`}><ArrowUpRight size={13} />{trend}</span>}
    <span>{sub}</span>
   </div>
  </div>
 );
}

function Dashboard({ products, low, go, notify, setDetailProduct, setEditingProduct, setModal }) {
 const total = products.reduce((s, p) => s + p.stock, 0);
 return (
  <>
   <PageHeading
    eyebrow="RINGKASAN INVENTARIS"
    title="Selamat datang kembali 👋"
    desc="Berikut ringkasan kondisi persediaan Toko Hijab Sakila hari ini."
    action="Catat barang masuk"
    icon={Plus}
    onAction={() => go('Barang Masuk')}
   />
   <div className="date-chip"><CalendarDays size={15} /> Kamis, 23 Oktober 2026 <span>•</span> Data inventaris aktif</div>
   <div className="stats-grid">
    <Stat label="Total unit stok" value={total.toLocaleString('id-ID')} sub="Unit dari semua varian" icon={Boxes} tone="teal" trend="8,2%" />
    <Stat label="Varian produk" value={products.length.toString().padStart(2, '0')} sub="SKU terdaftar" icon={Package} tone="blue" />
    <Stat label="Stok menipis" value={low.length.toString().padStart(2, '0')} sub="Perlu ditindaklanjuti" icon={AlertTriangle} tone="amber" />
    <Stat label="Estimasi nilai stok" value={money(products.reduce((s, p) => s + p.stock * p.price, 0))} sub="Berdasarkan harga satuan" icon={ShoppingBasket} tone="purple" />
   </div>

   <div className="dashboard-grid">
    <section className="panel chart-panel">
     <div className="panel-heading">
      <div>
       <h3>Pergerakan stok</h3>
       <p>Aktivitas barang masuk dan keluar selama 7 hari</p>
      </div>
      <button className="select-small" onClick={() => notify('Rentang tanggal demo: 7 hari terakhir')}>7 hari terakhir <ChevronDown size={14} /></button>
     </div>
     <div className="chart-legend">
      <span><i className="legend-dot masuk"></i>Barang masuk</span>
      <span><i className="legend-dot keluar"></i>Barang keluar</span>
     </div>
     <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
       <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
         <linearGradient id="fillIn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C97A86" stopOpacity={0.17} />
          <stop offset="95%" stopColor="#C97A86" stopOpacity={0} />
         </linearGradient>
         <linearGradient id="fillOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4A07A" stopOpacity={0.16} />
          <stop offset="95%" stopColor="#F4A07A" stopOpacity={0} />
         </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf1ef" />
        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 11 }} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 11 }} />
        <Tooltip contentStyle={{ border: '1px solid #EDE0DB', borderRadius: 12, fontSize: 12, boxShadow: '0 8px 24px #3D2C2C0a' }} />
        <Area type="monotone" dataKey="masuk" name="Barang masuk" stroke="#C97A86" strokeWidth={2.5} fill="url(#fillIn)" />
        <Area type="monotone" dataKey="keluar" name="Barang keluar" stroke="#F4A07A" strokeWidth={2.5} fill="url(#fillOut)" />
       </AreaChart>
      </ResponsiveContainer>
     </div>
    </section>

    <section className="panel alert-panel">
     <div className="panel-heading">
      <div>
       <h3>Perlu restock <span className="tiny-count">{low.length}</span></h3>
       <p>Varian di bawah batas minimum</p>
      </div>
      <button className="text-link" onClick={() => go('Peringatan Restock')}>Lihat semua <ArrowUpRight size={14} /></button>
     </div>
     <div className="alert-list">
      {low.slice(0, 4).map(p => (
       <div className="alert-row" key={p.sku}>
        <div className="product-thumb"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
        <div className="alert-product">
         <strong>{p.name}</strong>
         <small>{p.variant}</small>
         <div className="stock-track"><span style={{ width: Math.max(8, (p.stock / p.min) * 100) + '%' }}></span></div>
        </div>
        <div className="alert-qty">
         <strong>{p.stock} <small>unit</small></strong>
         <span>Min. {p.min}</span>
        </div>
       </div>
      ))}
     </div>
     <button className="btn btn-soft full-btn" onClick={() => go('Peringatan Restock')}>
      Kelola kebutuhan restock <ArrowUpRight size={15} />
     </button>
    </section>
   </div>

   <section className="panel table-panel">
    <div className="panel-heading">
     <div>
      <h3>Produk terbaru</h3>
      <p>Ringkasan persediaan per varian</p>
     </div>
     <button className="text-link" onClick={() => go('Produk & Varian')}>Lihat katalog <ArrowUpRight size={14} /></button>
    </div>
    <ProductTable products={products.slice(0, 5)} onDetail={setDetailProduct} onEdit={(p) => { setEditingProduct(p); setModal('edit_product'); }} />
   </section>
  </>
 );
}

function ProductTable({ products, onDetail, onEdit, onDelete, canEdit = true }) {
 return (
  <div className="table-scroll">
   <table>
    <thead>
     <tr>
      <th>PRODUK</th>
      <th>SKU</th>
      <th>KATEGORI</th>
      <th>BAHAN & MODEL</th>
      <th>STOK</th>
      <th>BATAS MIN.</th>
      <th>STATUS</th>
      <th>HARGA</th>
      <th>AKSI</th>
     </tr>
    </thead>
    <tbody>
     {products.map(p => (
      <tr key={p.sku}>
       <td>
        <div className="table-product">
         <div className="product-thumb small"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
         <div>
          <strong>{p.name}</strong>
          <small>{p.variant}</small>
         </div>
        </div>
       </td>
       <td><code>{p.sku}</code></td>
       <td><span className="category-pill">{p.category}</span></td>
       <td>{p.material} · {p.model}</td>
       <td><strong>{p.stock}</strong> <span className="muted">unit</span></td>
       <td>{p.min} unit</td>
       <td><Status stock={p.stock} min={p.min} /></td>
       <td>{money(p.price)}</td>
       <td>
        <div className="table-actions">
         <button className="icon-btn" title="Lihat detail spesifikasi" onClick={() => onDetail && onDetail(p)}>
          <Eye size={15} />
         </button>
         {canEdit && (
          <button className="icon-btn edit-btn" title="Edit varian produk" onClick={() => onEdit && onEdit(p)}>
           <Pencil size={15} />
          </button>
         )}
         {onDelete && (
          <button className="icon-btn delete-btn" title="Hapus varian produk" aria-label={`Hapus ${p.name} (${p.sku})`} onClick={() => onDelete(p)}>
           <Trash2 size={15} />
          </button>
         )}
        </div>
       </td>
      </tr>
     ))}
    </tbody>
   </table>
   {products.length === 0 && <div className="empty-state">Produk tidak ditemukan. Coba sesuaikan kata kunci atau filter.</div>}
  </div>
 );
}

function Status({ stock, min }) {
 return stock <= min ? (
  <span className="status status-low"><i />Stok menipis</span>
 ) : (
  <span className="status status-ok"><i />Stok aman</span>
 );
}

function Products({ products, query, setQuery, filter, setFilter, categoryFilter, setCategoryFilter, resetFilters, setModal, setDetailProduct, setEditingProduct, canEditProducts, onDeleteProduct }) {
 return (
  <>
   <PageHeading
    eyebrow="KATALOG INVENTARIS"
    title="Produk & varian"
    desc={canEditProducts
     ? 'Kelola katalog kerudung, SKU, atribut varian, dan batas minimum stok.'
     : 'Lihat katalog dan tambahkan varian baru. Pengubahan dan penghapusan permanen hanya tersedia untuk Owner.'}
    action="Tambah varian"
    onAction={() => setModal('product')}
   />
   <div className="stats-strip">
    <div><Package size={17} /><span>Total SKU</span><strong>{products.length}</strong></div>
    <div><CheckCircle2 size={17} /><span>Stok aman</span><strong>{products.filter(p => p.stock > p.min).length}</strong></div>
    <div><AlertTriangle size={17} /><span>Stok menipis</span><strong>{products.filter(p => p.stock <= p.min).length}</strong></div>
   </div>
   <section className="panel table-panel">
    <div className="toolbar">
     <div className="search-field">
      <Search size={16} />
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari nama, SKU, bahan, warna..." />
     </div>
     <div className="toolbar-actions">
      <select className="filter-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} title="Filter Kategori">
       <option value="Semua">Semua Kategori</option>
       <option value="Daily Wear">Daily Wear</option>
       <option value="Premium">Premium</option>
       <option value="Instant">Instant</option>
      </select>
      <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)} title="Filter Status Stok">
       <option value="Semua">Semua Stok</option>
       <option value="Stok menipis">Stok menipis (≤ Min)</option>
       <option value="Stok aman">Stok aman (&gt; Min)</option>
      </select>
      <button className="btn btn-secondary" onClick={resetFilters}><SlidersHorizontal size={15} /> Reset filter</button>
      <button
       className="icon-btn"
       onClick={() => {
        const blob = new Blob([['SKU,Nama,Varian,Kategori,Bahan,Model,Warna,Stok,Minimum,Harga,Pemasok', ...products.map(p => [p.sku, `"${p.name}"`, `"${p.variant}"`, p.category, p.material, p.model, p.color, p.stock, p.min, p.price, `"${p.supplier}"`].join(','))].join('\n')], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'katalog-sakila-demo.csv';
        a.click();
        URL.revokeObjectURL(a.href);
       }}
       title="Ekspor CSV Katalog"
      >
       <Download size={16} />
      </button>
     </div>
    </div>
    <ProductTable
     products={products}
     onDetail={setDetailProduct}
     canEdit={canEditProducts}
     onEdit={canEditProducts ? (p) => {
      setEditingProduct(p);
      setModal('edit_product');
     } : undefined}
    onDelete={onDeleteProduct}
    />
    <div className="table-bottom">
     <span>Menampilkan <strong>{products.length}</strong> varian produk</span>
    <span>Tersimpan di localStorage browser</span>
    </div>
   </section>
  </>
 );
}

function StockPage({ type, products, recordTransaction, notify, go }) {
 const incoming = type === 'in';
 const [selected, setSelected] = useState(products[0]?.sku || '');
 const [qty, setQty] = useState(10);
 const [ref, setRef] = useState('');
 const [note, setNote] = useState('');

 const p = products.find(x => x.sku === selected) || products[0];

 const handleConfirm = (e) => {
  e.preventDefault();
  if (!p) return;
  const success = recordTransaction({
   type,
   sku: p.sku,
   qty: Number(qty),
   ref: ref.trim(),
   note: note.trim()
  });
  if (success) {
   setRef('');
   setNote('');
  }
 };

 return (
  <>
   <PageHeading
    eyebrow="OPERASIONAL INVENTARIS"
    title={incoming ? 'Barang masuk' : 'Barang keluar'}
    desc={incoming ? 'Catat penerimaan kerudung dari pemasok dan perbarui stok secara konsisten.' : 'Catat stok keluar untuk penjualan harian atau retur barang cacat.'}
    action="Riwayat mutasi"
    icon={Clock3}
    onAction={() => go('Mutasi Stok')}
   />
   <div className="operation-grid">
    <section className="panel operation-form">
     <div className="form-title">
      <div className={`large-icon ${incoming ? 'mint' : 'peach'}`}>
       {incoming ? <ArrowDownToLine size={21} /> : <ArrowUpFromLine size={21} />}
      </div>
      <div>
       <h3>Form barang {incoming ? 'masuk' : 'keluar'}</h3>
       <p>Pencatatan langsung oleh Pemilik (Owner)</p>
      </div>
     </div>
     <form onSubmit={handleConfirm}>
      <label className="field">
       Pilih varian kerudung
       <div className="select-wrap">
        <select value={selected} onChange={e => setSelected(e.target.value)}>
         {products.map(item => (
          <option key={item.sku} value={item.sku}>
           {item.name} — {item.variant} (Stok: {item.stock} unit)
          </option>
         ))}
        </select>
       </div>
      </label>
      <label className="field">
       Jumlah unit yang {incoming ? 'diterima' : 'dikeluarkan'}
       <input
        type="number"
        min="1"
        value={qty}
        onChange={e => setQty(Math.max(1, Number(e.target.value)))}
        required
       />
      </label>
      <label className="field">
       {incoming ? 'Nomor faktur / surat jalan pemasok' : 'Referensi penjualan / retur barang'}
       <input
        value={ref}
        onChange={e => setRef(e.target.value)}
        placeholder={incoming ? 'Contoh: INV-2026-081' : 'Contoh: TRX-2026-104'}
       />
      </label>
      <label className="field">
       Catatan transaksi
       <textarea
        value={note}
        onChange={e => setNote(e.target.value)}
        placeholder="Tambahkan keterangan operasional bila diperlukan..."
        rows="3"
       />
      </label>
      <div className="info-note">
       <AlertTriangle size={16} />
       <span>
        {incoming
         ? 'Stok sistem akan bertambah dan mutasi kronologis akan diperbarui seketika.'
         : 'Sistem memvalidasi stok tidak boleh menjadi negatif. Transaksi diverifikasi oleh Owner.'}
       </span>
      </div>
      <button className="btn btn-primary full-btn" type="submit">
       <Check size={16} /> Konfirmasi barang {incoming ? 'masuk' : 'keluar'}
      </button>
     </form>
    </section>

    <section className="panel side-info">
     <div className="panel-heading">
      <div>
       <h3>Ringkasan transaksi</h3>
       <p>Periksa kembali sebelum konfirmasi</p>
      </div>
      <ScanBarcode size={19} className="muted-icon" />
     </div>
     {p && (
      <>
       <div className="preview-product">
        <div className="product-thumb large"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
        <div>
         <strong>{p.name}</strong>
         <p>{p.variant}</p>
         <code>{p.sku}</code>
        </div>
       </div>
       <div className="summary-lines">
        <div><span>Stok saat ini</span><strong>{p.stock} unit</strong></div>
        <div><span>Kuantitas mutasi</span><strong>{incoming ? `+${qty}` : `-${qty}`} unit</strong></div>
        <div className="summary-result">
         <span>Stok setelah transaksi</span>
         <strong className={!incoming && qty > p.stock ? 'negative' : 'positive'}>
          {incoming ? p.stock + qty : Math.max(0, p.stock - qty)} unit
         </strong>
        </div>
       </div>
       {!incoming && qty > p.stock ? (
        <span className="status status-low" style={{ marginTop: '14px' }}>
         <i /> Stok tidak mencukupi (Maks. {p.stock})
        </span>
       ) : (
        <Status stock={incoming ? p.stock + qty : p.stock - qty} min={p.min} />
       )}
      </>
     )}
     <div className="side-tip">
      <strong><ScanBarcode size={15} /> Pencatatan Terintegrasi Owner</strong>
      <p>Seluruh transaksi inventaris langsung tercatat atas nama Sakila Putri (Owner).</p>
     </div>
    </section>
   </div>
  </>
 );
}

function StockOpname({ products, role, pendingSubmission, onSubmitCounts, onApproveSubmission, notify }) {
 const isAdmin = role === 'admin';
 const [counts, setCounts] = useState(Object.fromEntries(products.map(p => [p.sku, p.stock])));

 const diffs = useMemo(() => {
  return products.map(p => {
   const physical = Number(counts[p.sku] ?? p.stock);
   return { sku: p.sku, diff: physical - p.stock };
  });
 }, [products, counts]);

 const hasDifferences = diffs.some(d => d.diff !== 0);
 const canSubmit = hasDifferences && !(isAdmin && pendingSubmission);

 return (
  <>
   <PageHeading
    eyebrow="REKONSILIASI INVENTARIS"
    title="Stock opname"
    desc="Bandingkan jumlah stok fisik dengan catatan sistem dan dokumentasikan selisih."
    action={isAdmin ? (pendingSubmission ? undefined : hasDifferences ? 'Kirim ke Owner' : undefined) : (hasDifferences ? 'Terapkan penyesuaian' : undefined)}
    icon={Check}
    onAction={() => {
     if (canSubmit) onSubmitCounts(counts);
    }}
   />
   <div className="notice-banner">
    <div><RefreshCw size={19} /></div>
    <p>
     <strong>{isAdmin ? 'Pemeriksaan fisik oleh Admin/Staf Gudang' : 'Persetujuan rekonsiliasi oleh Owner'}</strong><br />
     {isAdmin
      ? 'Masukkan hasil hitung fisik. Data akan menunggu tinjauan Owner sebelum mengubah stok sistem.'
      : 'Tinjau hasil fisik dan setujui penyesuaian. Setiap perubahan tercatat pada riwayat Mutasi Stok.'}
    </p>
    <span className="status status-neutral">{isAdmin ? 'Input Admin · Approval Owner' : 'Otorisasi Owner'}</span>
   </div>
   {pendingSubmission && (
    <div className="notice-banner">
     <div><Clock3 size={19} /></div>
     <p>
      <strong>Hasil stock opname menunggu persetujuan</strong><br />
      Diajukan oleh {pendingSubmission.submittedBy} pada {pendingSubmission.submittedAt}. Stok sistem belum diubah.
     </p>
     {!isAdmin && (
      <button className="btn btn-primary" onClick={onApproveSubmission}>
       <Check size={15} /> Setujui hasil
      </button>
     )}
    </div>
   )}
   <section className="panel table-panel">
    <div className="panel-heading">
     <div>
      <h3>Daftar pemeriksaan varian</h3>
      <p>{products.length} varian kerudung terdaftar</p>
     </div>
     <div style={{ display: 'flex', gap: '8px' }}>
      <button className="btn btn-secondary" onClick={() => setCounts(Object.fromEntries(products.map(p => [p.sku, p.stock])))}>
       Reset hitung fisik
      </button>
      <button className="btn btn-primary" disabled={!canSubmit} onClick={() => onSubmitCounts(counts)}>
       <Check size={15} /> {isAdmin ? 'Kirim untuk persetujuan' : 'Terapkan penyesuaian'}
      </button>
     </div>
    </div>
    <div className="table-scroll">
     <table>
      <thead>
       <tr>
        <th>PRODUK</th>
        <th>SKU</th>
        <th>STOK SISTEM</th>
        <th>HASIL FISIK (INPUT)</th>
        <th>SELISIH</th>
        <th>STATUS REKONSILIASI</th>
       </tr>
      </thead>
      <tbody>
       {products.map(p => {
        const physical = Number(counts[p.sku] ?? p.stock);
        const diff = physical - p.stock;
        return (
         <tr key={p.sku}>
          <td>
           <div className="table-product">
            <div className="product-thumb small"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
            <div>
             <strong>{p.name}</strong>
             <small>{p.variant}</small>
            </div>
           </div>
          </td>
          <td><code>{p.sku}</code></td>
          <td>{p.stock} unit</td>
          <td>
           <input
            className="inline-number"
            type="number"
            min="0"
            value={counts[p.sku] ?? p.stock}
            onChange={e => setCounts({ ...counts, [p.sku]: Math.max(0, Number(e.target.value)) })}
           />
          </td>
          <td>
           <strong className={diff < 0 ? 'negative' : diff > 0 ? 'positive' : ''}>
            {diff > 0 ? `+${diff}` : diff} unit
           </strong>
          </td>
          <td>
           {diff === 0 ? (
            <span className="status status-ok"><i />Sesuai</span>
           ) : (
            <span className="status status-low"><i />Perlu penyesuaian</span>
           )}
          </td>
         </tr>
        );
       })}
      </tbody>
     </table>
    </div>
   </section>
  </>
 );
}

function Restock({ products, low, restockRequests, onRestockAction, onCancelRestock, onRestoreRestock, readOnly = false, notify }) {
 const [restockFilter, setRestockFilter] = useState('all');

 const allCount = low.length;
 const actionNeededCount = low.filter(p => !restockRequests[p.sku] || restockRequests[p.sku]?.status === 'suggested').length;
 const approvedCount = low.filter(p => ['approved', 'ordered'].includes(restockRequests[p.sku]?.status)).length;
 const cancelledCount = low.filter(p => restockRequests[p.sku]?.status === 'cancelled').length;

 const displayedLow = useMemo(() => {
  if (restockFilter === 'action_needed') {
   return low.filter(p => !restockRequests[p.sku] || restockRequests[p.sku]?.status === 'suggested');
  }
  if (restockFilter === 'approved') {
   return low.filter(p => ['approved', 'ordered'].includes(restockRequests[p.sku]?.status));
  }
  if (restockFilter === 'cancelled') {
   return low.filter(p => restockRequests[p.sku]?.status === 'cancelled');
  }
  return low;
 }, [low, restockRequests, restockFilter]);

 const restockMessage = low.length === 0
  ? 'Peringatan restock Toko Hijab Sakila\nAlhamdulillah, semua stok aman. Tidak ada produk di bawah batas minimum.'
  : [
   'Daftar Peringatan Restock Toko Hijab Sakila',
   ...low.map((product, index) => `${index + 1}. ${product.name} (${product.sku})\n   Warna/model: ${product.color} / ${product.model}\n   Stok saat ini: ${product.stock} unit\n   Batas minimum: ${product.min} unit`)
  ].join('\n');

 return (
  <>
   <PageHeading
    eyebrow="PENGENDALIAN PERSEDIAAN"
    title="Peringatan restock"
    desc="Daftar varian yang mencapai atau berada di bawah batas minimum (Safety Stock)."
    beforeAction={!readOnly && (
     <button type="button" className="btn btn-wa" onClick={() => openWhatsAppMessage(restockMessage)}>
      <img src="/wa.jpg" alt="" aria-hidden="true" className="w-5 h-5 object-contain rounded-full" /> Kirim ke WA
     </button>
    )}
    action={readOnly ? undefined : 'Ekspor rekap restock'}
    icon={Download}
    onAction={readOnly ? undefined : () => {
     const rows = [
      'SKU,Produk,Varian,Stok Saat Ini,Safety Stock,Rekomendasi Pesan,Pemasok,Prioritas,Status',
      ...displayedLow.map(p => {
       const req = restockRequests[p.sku];
       const st = req?.status || 'suggested';
       return [
        p.sku,
        `"${p.name}"`,
        `"${p.variant}"`,
        p.stock,
        p.min,
        Math.max(p.min * 2 - p.stock, p.min),
        `"${p.supplier}"`,
        p.stock <= p.min / 2 ? 'Tinggi' : 'Sedang',
        st
       ].join(',');
      })
     ];
     const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
     const a = document.createElement('a');
     a.href = URL.createObjectURL(blob);
     a.download = 'rekap-restock-sakila.csv';
     a.click();
     URL.revokeObjectURL(a.href);
     notify('Daftar kebutuhan restock berhasil diunduh dalam format CSV (demo)');
    }}
   />
   <div className="restock-summary">
    <div className="restock-summary-icon"><BellRing size={20} /></div>
    <div>
     <strong>{actionNeededCount + approvedCount} varian memerlukan perhatian pengadaan {cancelledCount > 0 && `(${cancelledCount} usulan dibatalkan)`}</strong>
     <p>{readOnly
      ? 'Laporkan produk yang stoknya menipis kepada Owner. Persetujuan dan pemesanan restock hanya dapat dilakukan oleh Owner.'
      : 'Rumus rekomendasi: max(2 × safety stock − stok saat ini, safety stock). Otorisasi langsung oleh Pemilik Toko (Owner).'}
     </p>
    </div>
    <span className={`status ${actionNeededCount > 0 ? 'status-low' : 'status-ok'}`}>
     {actionNeededCount > 0 ? 'Perlu tindakan' : 'Terkendali'}
    </span>
   </div>

   {!readOnly && <div className="tab-pill-group">
    <button className={`tab-pill ${restockFilter === 'all' ? 'active' : ''}`} onClick={() => setRestockFilter('all')}>
     Semua Item ({allCount})
    </button>
    <button className={`tab-pill ${restockFilter === 'action_needed' ? 'active' : ''}`} onClick={() => setRestockFilter('action_needed')}>
     Perlu Tindakan ({actionNeededCount})
    </button>
    <button className={`tab-pill ${restockFilter === 'approved' ? 'active' : ''}`} onClick={() => setRestockFilter('approved')}>
     Disetujui / PO ({approvedCount})
    </button>
    <button className={`tab-pill ${restockFilter === 'cancelled' ? 'active' : ''}`} onClick={() => setRestockFilter('cancelled')}>
     Dibatalkan ({cancelledCount})
    </button>
   </div>}

   <section className="panel table-panel">
    <div className="panel-heading">
     <div>
      <h3>Daftar kebutuhan restock</h3>
      <p>Urutan prioritas berdasarkan rasio ketersediaan stok · Filter: {restockFilter === 'all' ? 'Semua' : restockFilter === 'action_needed' ? 'Perlu Tindakan' : restockFilter === 'approved' ? 'Disetujui/PO' : 'Dibatalkan'}</p>
     </div>
     <span className="status status-neutral">Otorisasi Owner</span>
    </div>
    <div className="table-scroll">
     <table>
      <thead>
       <tr>
        <th>PRODUK</th>
        <th>STOK SAAT INI</th>
        <th>SAFETY STOCK</th>
        {!readOnly && <th>REKOMENDASI PESAN</th>}
        {!readOnly && <th>PEMASOK</th>}
        {!readOnly && <th>PRIORITAS</th>}
        {!readOnly && <th>STATUS PERSETUJUAN</th>}
        {!readOnly && <th>AKSI OWNER</th>}
       </tr>
      </thead>
      <tbody>
       {displayedLow.map(p => {
        const req = restockRequests[p.sku];
        const isUrgent = p.stock <= p.min / 2;
        const recQty = Math.max(p.min * 2 - p.stock, p.min);
        const status = req?.status || 'suggested';
        return (
         <tr key={p.sku}>
          <td>
           <div className="table-product">
            <div className="product-thumb small"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
            <div>
             <strong>{p.name}</strong>
             <small>{p.variant}</small>
            </div>
           </div>
          </td>
          <td><strong className="negative">{p.stock} unit</strong></td>
          <td>{p.min} unit</td>
          {!readOnly && <td><strong>{recQty} unit</strong></td>}
          {!readOnly && <td>{p.supplier}</td>}
          {!readOnly && <td>
           <span className={`priority ${isUrgent ? 'urgent' : 'medium'}`}>
            {isUrgent ? 'Tinggi' : 'Sedang'}
           </span>
          </td>}
          {!readOnly && <td>
           {status === 'suggested' ? (
            <span className="restock-pill suggested">Diusulkan Sistem</span>
           ) : status === 'approved' ? (
            <span className="restock-pill approved">Disetujui Owner</span>
           ) : status === 'ordered' ? (
            <span className="restock-pill ordered">Dipesan (PO)</span>
           ) : (
            <span className="restock-pill cancelled">
             <XCircle size={11} /> Dibatalkan Owner
            </span>
           )}
          </td>}
          {!readOnly && <td>
           <div className="restock-actions">
            {status === 'suggested' && (
             <>
              <button className="btn btn-small btn-primary" onClick={() => onRestockAction(p.sku)} title="Setujui pengadaan varian ini">
               <ShieldCheck size={14} /> Setujui
              </button>
              <button className="btn btn-small btn-cancel" onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan peringatan restock untuk varian ini">
               <XCircle size={13} /> Batalkan
              </button>
             </>
            )}
            {status === 'approved' && (
             <>
              <button className="btn btn-small btn-secondary" onClick={() => onRestockAction(p.sku)} title="Terbitkan Surat Pesanan (PO) ke pemasok">
               Terbitkan PO
              </button>
              <button className="btn btn-small btn-cancel" onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan persetujuan restock ini">
               <XCircle size={13} /> Batal
              </button>
             </>
            )}
            {status === 'ordered' && (
             <>
              <span className="status status-ok" style={{ fontSize: '9.5px', padding: '3px 8px' }}>
               <i /> PO Terbit
              </span>
              <button className="btn btn-small btn-cancel" onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan Purchase Order varian ini">
               <XCircle size={13} /> Batalkan PO
              </button>
             </>
            )}
            {status === 'cancelled' && (
             <button className="btn btn-small btn-restore" onClick={() => onRestoreRestock && onRestoreRestock(p.sku)} title="Kembalikan status restock ke usulan sistem">
              <RotateCcw size={13} /> Pulihkan usulan
             </button>
            )}
           </div>
          </td>}
         </tr>
        );
       })}
      </tbody>
     </table>
     {displayedLow.length === 0 && (
      <div className="empty-state">
       {restockFilter === 'cancelled'
        ? 'Belum ada usulan restock yang dibatalkan.'
        : restockFilter === 'approved'
        ? 'Belum ada restock yang disetujui atau diterbitkan PO.'
        : restockFilter === 'action_needed'
        ? 'Semua usulan restock telah diproses atau dibatalkan.'
        : 'Alhamdulillah, seluruh stok berada di atas batas minimum.'}
      </div>
     )}
    </div>
    <div className="table-bottom">
     <span>Rekomendasi dihitung otomatis untuk menjaga ketersediaan barang.</span>
     <span>Menampilkan <strong>{displayedLow.length}</strong> dari {low.length} item</span>
    </div>
   </section>
   {!readOnly && <div className="note-card">
    <AlertTriangle size={17} />
    <p>
     <strong>Notifikasi Gateway:</strong> Pengiriman pesan konfirmasi pengadaan via WhatsApp Gateway dan email supplier akan diintegrasikan pada backend Laravel.
    </p>
   </div>}
  </>
 );
}

function Suppliers({ suppliers, products, setModal, setDetailSupplier, notify }) {
 return (
  <>
   <PageHeading
    eyebrow="JARINGAN PENGADAAN"
    title="Direktori pemasok"
    desc="Kelola kontak dan rekanan penyedia bahan kerudung Toko Hijab Sakila."
    action="Tambah pemasok"
    onAction={() => setModal('supplier')}
   />
   <div className="supplier-grid">
    {suppliers.map(s => {
     const countProducts = products.filter(p => p.supplier === s.name).length;
     return (
      <div className="panel supplier-card" key={s.id}>
       <div className="supplier-top">
        <div className="supplier-logo">{s.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>
        <span className="status status-ok"><i />{s.status}</span>
       </div>
       <h3>{s.name}</h3>
       <p className="supplier-cats">{s.categories}</p>
       <div className="supplier-contact">
        <div><Truck size={15} />{s.phone}</div>
        <div><span>@</span>{s.email}</div>
       </div>
       <div style={{ fontSize: '10px', color: '#9E8E89', marginBottom: '14px' }}>
        Memasok: <strong>{countProducts} varian produk</strong>
       </div>
       <button className="btn btn-secondary full-btn" onClick={() => setDetailSupplier(s)}>
        Lihat profil & katalog <ArrowUpRight size={15} />
       </button>
      </div>
     );
    })}
   </div>
  </>
 );
}

function Mutations({ mutations, notify }) {
 const [filterType, setFilterType] = useState('Semua');
 const [searchRef, setSearchRef] = useState('');

 const filteredMutations = useMemo(() => {
  return mutations.filter(m => {
   const matchType = filterType === 'Semua' || m.type === filterType;
   const matchSearch = (m.product + ' ' + m.sku + ' ' + m.ref + ' ' + m.officer + ' ' + m.note).toLowerCase().includes(searchRef.toLowerCase());
   return matchType && matchSearch;
  });
 }, [mutations, filterType, searchRef]);

 return (
  <>
   <PageHeading
    eyebrow="AUDIT PERSURATAN & LOG"
    title="Mutasi stok kronologis"
    desc="Riwayat pergerakan keluar-masuk barang dan penyesuaian opname secara berurutan."
    action="Ekspor mutasi"
    icon={Download}
    onAction={() => {
     const rows = [
      'Waktu,Jenis Transaksi,Produk,SKU,Perubahan,Petugas,Referensi,Catatan',
      ...filteredMutations.map(r => [
       `"${r.time}"`,
       r.type,
       `"${r.product}"`,
       r.sku,
       r.change,
       `"${r.officer}"`,
       r.ref,
       `"${r.note}"`
      ].join(','))
     ];
     const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
     const a = document.createElement('a');
     a.href = URL.createObjectURL(blob);
     a.download = 'riwayat-mutasi-sakila.csv';
     a.click();
     URL.revokeObjectURL(a.href);
     notify('Riwayat mutasi berhasil diekspor ke file CSV');
    }}
   />
   <section className="panel table-panel">
    <div className="toolbar">
     <div className="search-field">
      <Search size={16} />
      <input
       value={searchRef}
       onChange={e => setSearchRef(e.target.value)}
       placeholder="Cari referensi, produk, atau catatan..."
      />
     </div>
     <div className="toolbar-actions">
      <select className="filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
       <option value="Semua">Semua Transaksi</option>
       <option value="Barang masuk">Barang masuk</option>
       <option value="Barang keluar">Barang keluar</option>
       <option value="Stock opname">Stock opname</option>
      </select>
     </div>
    </div>
    <div className="table-scroll">
     <table>
      <thead>
       <tr>
        <th>WAKTU</th>
        <th>JENIS TRANSAKSI</th>
        <th>PRODUK</th>
        <th>SKU</th>
        <th>PERUBAHAN</th>
        <th>PETUGAS</th>
        <th>REFERENSI</th>
        <th>CATATAN</th>
       </tr>
      </thead>
      <tbody>
       {filteredMutations.map(r => (
        <tr key={r.id}>
         <td>{r.time}</td>
         <td>
          <span className={`movement-type ${r.type === 'Barang masuk' ? 'movement-in' : r.type === 'Barang keluar' ? 'movement-out' : 'movement-adjust'}`}>
           {r.type}
          </span>
         </td>
         <td><strong>{r.product}</strong></td>
         <td><code>{r.sku}</code></td>
         <td>
          <strong className={r.change > 0 ? 'positive' : 'negative'}>
           {r.change > 0 ? `+${r.change}` : r.change} unit
          </strong>
         </td>
         <td>{r.officer}</td>
         <td><code>{r.ref}</code></td>
         <td className="muted">{r.note}</td>
        </tr>
       ))}
      </tbody>
     </table>
     {filteredMutations.length === 0 && <div className="empty-state">Tidak ada mutasi yang cocok dengan kriteria pencarian.</div>}
    </div>
    <div className="table-bottom">
     <span>Menampilkan <strong>{filteredMutations.length}</strong> transaksi</span>
     <span>Riwayat terverifikasi oleh Sakila Putri (Owner)</span>
    </div>
   </section>
  </>
 );
}

function Reports({ products, mutations, role, activeProfile, setExportPreview, notify }) {
 const [period, setPeriod] = useState('6 Bulan');
 const today = new Date();
 const dailyMutations = mutations.filter(mutation =>
  isOnLocalDate(mutation.createdAt, today) &&
  String(mutation.officer || '').includes(activeProfile.name)
 );
 if (role === 'admin') {
  const incoming = dailyMutations
   .filter(mutation => mutation.type === 'Barang masuk')
   .reduce((sum, mutation) => sum + mutation.change, 0);
  const outgoing = dailyMutations
   .filter(mutation => mutation.type === 'Barang keluar')
   .reduce((sum, mutation) => sum + Math.abs(mutation.change), 0);
  return (
   <>
    <PageHeading
     eyebrow="REKAP HARIAN GUDANG"
     title="Laporan aktivitas saya"
     desc="Rekap lokal aktivitas barang masuk/keluar yang dicatat akun Admin ini hari ini."
    />
    <div className="stats-grid report-stats">
     <Stat label="Barang masuk hari ini" value={`${incoming} unit`} sub={`${dailyMutations.filter(m => m.type === 'Barang masuk').length} transaksi`} icon={ArrowDownToLine} tone="teal" />
     <Stat label="Barang keluar hari ini" value={`${outgoing} unit`} sub={`${dailyMutations.filter(m => m.type === 'Barang keluar').length} transaksi`} icon={ArrowUpFromLine} tone="blue" />
     <Stat label="Total aktivitas" value={dailyMutations.length} sub="Dicatat oleh akun ini" icon={Boxes} tone="purple" />
    </div>
    <section className="panel table-panel">
     <div className="panel-heading">
      <div><h3>Mutasi yang dicatat hari ini</h3><p>Hanya transaksi milik akun Admin yang sedang aktif.</p></div>
      <span className="status status-neutral">Rekap demo</span>
     </div>
     <div className="table-scroll">
      <table>
       <thead><tr><th>WAKTU</th><th>JENIS</th><th>PRODUK</th><th>SKU</th><th>JUMLAH</th><th>REFERENSI</th></tr></thead>
       <tbody>
        {dailyMutations.map(mutation => (
         <tr key={mutation.id}>
          <td>{mutation.time}</td>
          <td>{mutation.type}</td>
          <td>{mutation.product}</td>
          <td><code>{mutation.sku}</code></td>
          <td>{mutation.change > 0 ? '+' : ''}{mutation.change} unit</td>
          <td>{mutation.ref || '-'}</td>
         </tr>
        ))}
       </tbody>
      </table>
      {dailyMutations.length === 0 && <div className="empty-state">Belum ada transaksi yang dicatat akun ini hari ini.</div>}
     </div>
    </section>
   </>
  );
 }

 const dataMap = {
  '6 Bulan': [
   { month: 'Mei', masuk: 220, keluar: 180 },
   { month: 'Jun', masuk: 280, keluar: 210 },
   { month: 'Jul', masuk: 250, keluar: 240 },
   { month: 'Agu', masuk: 330, keluar: 260 },
   { month: 'Sep', masuk: 290, keluar: 310 },
   { month: 'Okt', masuk: 360, keluar: 275 }
  ],
  '3 Bulan': [
   { month: 'Agu', masuk: 330, keluar: 260 },
   { month: 'Sep', masuk: 290, keluar: 310 },
   { month: 'Okt', masuk: 360, keluar: 275 }
  ],
  'Bulan Ini': [
   { month: 'Mgg 1', masuk: 85, keluar: 65 },
   { month: 'Mgg 2', masuk: 95, keluar: 70 },
   { month: 'Mgg 3', masuk: 80, keluar: 60 },
   { month: 'Mgg 4', masuk: 100, keluar: 80 }
  ]
 };

 const currentData = dataMap[period] || dataMap['6 Bulan'];
 const totalIncoming = currentData.reduce((sum, item) => sum + item.masuk, 0);
 const totalOutgoing = currentData.reduce((sum, item) => sum + item.keluar, 0);
 const inventoryValue = products.reduce((sum, product) => sum + product.stock * product.price, 0);
 const restockCount = products.filter(product => product.stock <= product.min).length;
 const reportMessage = [
  'Ringkasan Laporan Persediaan Toko Hijab Sakila',
  `Periode: ${period}`,
  `Total barang masuk: ${totalIncoming} unit`,
  `Total barang keluar: ${totalOutgoing} unit`,
  `Nilai persediaan: ${money(inventoryValue)}`,
  `Varian perlu restock: ${restockCount}`
 ].join('\n');

 return (
  <>
   <PageHeading
    eyebrow="ANALISIS & PELAPORAN"
    title="Laporan persediaan"
    desc="Pantau pergerakan persediaan dan siapkan rekap operasional berkala."
    beforeAction={
     <button type="button" className="btn btn-wa" onClick={() => openWhatsAppMessage(reportMessage)}>
      <img src="/wa.jpg" alt="" aria-hidden="true" className="w-5 h-5 object-contain rounded-full" /> Kirim ke WA
     </button>
    }
    action="Pratinjau cetak"
    icon={Download}
    onAction={() => setExportPreview({ title: 'Laporan Rekapitulasi Inventaris', format: 'PDF / XLSX' })}
   />
   <div className="stats-grid report-stats">
    <Stat label="Barang masuk periode ini" value={`${totalIncoming} unit`} sub={`Total ${period}`} icon={ArrowDownToLine} tone="teal" />
    <Stat label="Barang keluar periode ini" value={`${totalOutgoing} unit`} sub={`Total ${period}`} icon={ArrowUpFromLine} tone="blue" />
    <Stat label="Nilai persediaan saat ini" value={money(inventoryValue)} sub="Kalkulasi harga satuan" icon={ShoppingBasket} tone="purple" />
    <Stat label="Perlu restock" value={`${restockCount} varian`} sub="Berdasarkan safety stock" icon={AlertTriangle} tone="amber" />
   </div>
   <section className="panel report-chart">
    <div className="panel-heading">
     <div>
      <h3>Tren barang masuk & keluar</h3>
      <p>Data aktivitas inventaris Toko Hijab Sakila ({period})</p>
     </div>
     <select className="filter-select" value={period} onChange={e => { setPeriod(e.target.value); notify(`Periode laporan diubah: ${e.target.value}`); }}>
      <option value="6 Bulan">6 Bulan Terakhir</option>
      <option value="3 Bulan">3 Bulan Terakhir</option>
      <option value="Bulan Ini">Bulan Ini (Oktober)</option>
     </select>
    </div>
    <div className="report-chart-wrap">
     <ResponsiveContainer width="100%" height="100%">
      <BarChart data={currentData} margin={{ top: 12, right: 12, left: -12, bottom: 0 }} barGap={8}>
       <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf1ef" />
       <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 12 }} dy={9} />
       <YAxis axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 11 }} />
       <Tooltip contentStyle={{ border: '1px solid #EDE0DB', borderRadius: 12, fontSize: 12 }} />
       <Bar dataKey="masuk" name="Barang masuk" fill="#C97A86" radius={[5, 5, 0, 0]} />
       <Bar dataKey="keluar" name="Barang keluar" fill="#F4A07A" radius={[5, 5, 0, 0]} />
      </BarChart>
     </ResponsiveContainer>
    </div>
   </section>
   <div className="export-grid">
    {[
     ['Laporan stok', 'Ringkasan seluruh varian, stock on hand, dan safety stock', 'PDF / XLSX'],
     ['Laporan mutasi', 'Riwayat kronologis barang masuk, keluar, dan adjustment', 'PDF / XLSX'],
     ['Kebutuhan restock', 'Daftar prioritas pengadaan kerudung per pemasok', 'PDF / XLSX']
    ].map((x) => (
     <div className="panel export-card" key={x[0]}>
      <div className="export-icon"><FileSpreadsheet size={19} /></div>
      <h3>{x[0]}</h3>
      <p>{x[1]}</p>
      <button className="text-link" onClick={() => setExportPreview({ title: x[0], format: x[2] })}>
       Siapkan ekspor <ArrowUpRight size={14} />
      </button>
      <span className="export-format">{x[2]}</span>
     </div>
    ))}
   </div>
  </>
 );
}

function OwnerAccountPage({ userProfile, setModal, onLogout, notify }) {
 return (
  <>
   <PageHeading
    eyebrow="AKSES TUNGGAL SISTEM"
    title="Akun Pemilik (Owner)"
    desc="Identitas resmi dan wewenang penuh pengelola sistem persediaan Toko Hijab Sakila."
    action="Edit profil"
    icon={UserCog}
    onAction={() => setModal('edit_profile')}
   />
   <div className="notice-banner">
    <div><ShieldCheck size={20} /></div>
    <p>
     <strong>Sistem Dikonfigurasi Khusus Akses Pemilik (Owner)</strong><br />
     Seluruh modul, persetujuan pengadaan restock, penyesuaian stock opname, dan laporan keuangan persediaan dioperasikan langsung oleh Sakila Putri.
    </p>
    <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={onLogout}>
     <LogOut size={14} /> Logout
    </button>
   </div>

   <div className="role-grid">
    <div className="panel role-card">
     <div className="role-icon owner"><Users size={19} /></div>
     <h3>Profil Pemilik Toko</h3>
     <p style={{ marginBottom: '14px' }}>Informasi identitas dan kontak pemilik yang terdaftar pada sistem.</p>
     <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '11px', color: '#5A3B3B' }}>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Nama Lengkap</span><strong>{userProfile.name}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Email Resmi</span><strong>{userProfile.email}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Nomor Kontak / WhatsApp</span><strong>{userProfile.phone}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Unit Usaha</span><strong>{userProfile.storeName}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Tingkat Hak Akses</span><span className="role-pill">Owner (Akses Penuh)</span></div>
     </div>
     <div style={{ marginTop: '20px' }}>
      <button className="btn btn-secondary full-btn" onClick={() => setModal('edit_profile')}>
       <UserCog size={15} /> Perbarui profil
      </button>
     </div>
    </div>

    <div className="panel role-card">
     <div className="role-icon owner" style={{ background: '#FAE8EC', color: '#A8606D' }}><Lock size={19} /></div>
     <h3>Hak Akses & Otorisasi Eksklusif</h3>
     <p>Hak wewenang pemilik dalam pengelolaan operasional persediaan kerudung:</p>
     <ul>
      <li><Check size={14} />Akses monitoring dashboard eksekutif & valuasi stok</li>
      <li><Check size={14} />Otorisasi langsung pengadaan dan pesanan restock (PO)</li>
      <li><Check size={14} />Penetapan batas minimum persediaan (Safety Stock)</li>
      <li><Check size={14} />Pencatatan dan verifikasi barang masuk dari pemasok</li>
      <li><Check size={14} />Pengendalian transaksi stok keluar dan penjualan</li>
      <li><Check size={14} />Rekonsiliasi dan penyesuaian hasil stock opname fisik</li>
      <li><Check size={14} />Unduh dan cetak rekap laporan persediaan berkala</li>
     </ul>
    </div>
   </div>
  </>
 );
}

function AdminAccountPage({ profile, onEditProfile, onChangePassword, onLogout }) {
 return (
  <>
   <PageHeading
    eyebrow="AKUN PENGGUNA"
    title="Profil Admin / Staf Gudang"
    desc="Kelola identitas akun dan keamanan sesi kerja."
   />
   <div className="notice-banner">
    <div><ShieldCheck size={20} /></div>
    <p><strong>Akses operasional terbatas</strong><br />Anda dapat mencatat transaksi gudang dan melaporkan stok menipis. Persetujuan restock, penghapusan permanen, serta approval stock opname tetap milik Owner.</p>
    <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={onLogout}><LogOut size={14} /> Logout</button>
   </div>
   <div className="role-grid">
    <div className="panel role-card">
     <div className="role-icon admin"><Users size={19} /></div>
     <h3>Profil Saya</h3>
     <p style={{ marginBottom: '14px' }}>Informasi akun Admin/Staf Gudang pada simulasi lokal ini.</p>
     <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '11px', color: '#5A3B3B' }}>
      <div><span className="muted">Nama</span><br /><strong>{profile.name}</strong></div>
      <div><span className="muted">Email</span><br /><strong>{profile.email}</strong></div>
      <div><span className="muted">Toko</span><br /><strong>{profile.storeName}</strong></div>
      <div><span className="muted">Peran</span><br /><span className="role-pill">Admin / Staf Gudang</span></div>
     </div>
     <div style={{ marginTop: '20px', display: 'grid', gap: '8px' }}>
      <button className="btn btn-secondary full-btn" onClick={onEditProfile}><UserCog size={15} /> Edit profil</button>
      <button className="btn btn-secondary full-btn" onClick={onChangePassword}><Lock size={15} /> Ubah kata sandi</button>
     </div>
    </div>
    <div className="panel role-card">
     <div className="role-icon admin"><Lock size={19} /></div>
     <h3>Hak Akses Admin</h3>
     <p>Ruang lingkup operasional sesuai matriks hak akses:</p>
     <ul>
      <li><Check size={14} />Melihat dan menambah produk tanpa edit/hapus permanen</li>
      <li><Check size={14} />Mencatat transaksi barang masuk dan keluar</li>
      <li><Check size={14} />Menginput stok fisik untuk ditinjau Owner</li>
      <li><Check size={14} />Melihat daftar produk yang stoknya menipis</li>
      <li><Check size={14} />Melihat rekap harian mutasi yang dicatat sendiri</li>
      <li><X size={14} />Tidak dapat menyetujui restock atau stock opname</li>
     </ul>
    </div>
   </div>
  </>
 );
}

createRoot(document.getElementById('root')).render(<App />);
