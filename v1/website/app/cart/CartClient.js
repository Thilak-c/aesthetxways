'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getCartItems,
  removeFromCart,
  updateCartQuantity,
  updateItemSize,
  clearCart,
} from '@/components/cart/cartStore';
import {
  PRE_ORDER_DELIVERY_LABEL,
  getFallbackDeliveryDate,
  isFutureDeliveryEtd,
} from '@/lib/deliveryDate';

const SIZE_MAP = {
  S: 'S / 28',
  M: 'M / 30',
  L: 'L / 32',
  XL: 'XL / 34',
  XXL: 'XXL / 36',
  '28': 'S / 28',
  '30': 'M / 30',
  '32': 'L / 32',
  '34': 'XL / 34',
  '36': 'XXL / 36',
};

const getDisplaySize = (size, sizeDisplayType) => {
  if (sizeDisplayType === 'numeric' && SIZE_MAP[size]) {
    return SIZE_MAP[size];
  }
  return size;
};

const SIZE_CHART = [
  { size: 'S / 28', inLength: '28', cmLength: '71', us: '28', eu: '44' },
  { size: 'M / 30', inLength: '30', cmLength: '76', us: '30', eu: '46' },
  { size: 'L / 32', inLength: '32', cmLength: '81', us: '32', eu: '48' },
  { size: 'XL / 34', inLength: '34', cmLength: '86', us: '34', eu: '50' },
  { size: 'XXL / 36', inLength: '36', cmLength: '91', us: '36', eu: '52' },
];

export default function CartClient({ initialStep = 'bag' }) {
  const router = useRouter();

  // Steps: 'bag' | 'address' | 'payment' | 'confirmation'
  const [checkoutStep, setCheckoutStep] = useState(initialStep);
  const [isStepTransitioning, setIsStepTransitioning] = useState(false);

  const renderAccordionBody = (isOpen, children) => (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );

  const renderPaymentCaret = (isOpen) => (
    <img
      src="/images/payments/caret-down.svg"
      alt=""
      className={`w-5 h-5 shrink-0 transition-transform duration-300 ease-out ${
        isOpen ? 'rotate-180' : 'rotate-0'
      }`}
    />
  );

  const goToStep = (newStep, callback) => {
    setIsStepTransitioning(true);
    setTimeout(() => {
      setCheckoutStep(newStep);
      window.scrollTo({ top: 0 });
      if (typeof callback === 'function') callback();
      requestAnimationFrame(() => {
        setTimeout(() => {
          setIsStepTransitioning(false);
        }, 30);
      });
    }, 250);
  };
  const [cartItems, setCartItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [wishlist, setWishlist] = useState({});
  const [productsCatalog, setProductsCatalog] = useState([]);

  // Change Size Modal State
  const [sizeModalItem, setSizeModalItem] = useState(null);
  const [isSizeModalMounted, setIsSizeModalMounted] = useState(false);
  const [isSizeModalVisible, setIsSizeModalVisible] = useState(false);
  const [isSizeBackdropVisible, setIsSizeBackdropVisible] = useState(false);
  const sizeTimerRef = useRef(null);

  // Remove Item Confirmation Modal State
  const [removeModalItem, setRemoveModalItem] = useState(null);
  const [isRemoveModalMounted, setIsRemoveModalMounted] = useState(false);
  const [isRemoveModalVisible, setIsRemoveModalVisible] = useState(false);
  const [isRemoveBackdropVisible, setIsRemoveBackdropVisible] = useState(false);
  const [removingItemKey, setRemovingItemKey] = useState(null);
  const removeTimerRef = useRef(null);
  const slideRemoveTimerRef = useRef(null);

  // Size Guide Modal State
  const [isSizeGuideMounted, setIsSizeGuideMounted] = useState(false);
  const [isSizeGuideVisible, setIsSizeGuideVisible] = useState(false);
  const [sizeGuideUnit, setSizeGuideUnit] = useState('in'); // 'in' | 'cm'
  const sizeGuideTimerRef = useRef(null);

  // Fetch product catalog to determine available sizes accurately
  useEffect(() => {
    let isMounted = true;
    async function loadProducts() {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) return;
        const text = await res.text();
        if (!text || !text.trim()) return;
        const data = JSON.parse(text);
        if (isMounted && data?.success && Array.isArray(data.products)) {
          setProductsCatalog(data.products);
        }
      } catch (e) {
        // Silently handle if request was aborted or invalid json
      }
    }
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const getProductForCartItem = (item) => {
    if (!item) return null;
    const pId = item.productId || item.id || item._id;
    return productsCatalog.find(
      (p) => p.itemId === pId || p._id === pId || p.id === pId
    );
  };

  const isCartItemPreOrder = (item) => {
    if (!item) return false;
    const prod = getProductForCartItem(item);
    if (prod) {
      return Boolean(prod.inStock === false && prod.preOrderEnabled);
    }
    return Boolean(item.isPreOrder);
  };

  const getAvailableSizesForItem = (item) => {
    if (!item) return ['OS'];
    const prod = getProductForCartItem(item);
    if (prod?.availableSizes && Array.isArray(prod.availableSizes) && prod.availableSizes.length > 0) {
      return prod.availableSizes;
    }
    if (item.availableSizes && Array.isArray(item.availableSizes) && item.availableSizes.length > 0) {
      return item.availableSizes;
    }
    const cat = (item.category || prod?.category || '').toLowerCase();
    const name = (item.name || prod?.name || '').toLowerCase();
    const sz = (item.size || '').toUpperCase();
    if (
      cat.includes('cap') ||
      name.includes('cap') ||
      cat.includes('hat') ||
      name.includes('hat') ||
      cat.includes('headwear') ||
      cat.includes('eyewear') ||
      cat.includes('access') ||
      sz === 'OS' ||
      sz === 'ONE SIZE' ||
      sz === 'FREE SIZE' ||
      sz === 'REGULAR'
    ) {
      return [item.size || 'OS'];
    }
    if (['S', 'M', 'L', 'XL', 'XXL'].includes(item.size)) {
      return ['S', 'M', 'L', 'XL', 'XXL'];
    }
    return [item.size || 'OS'];
  };

  const itemHasMultipleSizes = (item) => {
    if (!item) return false;
    const prod = getProductForCartItem(item);
    const cat = (item.category || prod?.category || '').toLowerCase();
    const name = (item.name || prod?.name || '').toLowerCase();
    const sz = (item.size || '').toUpperCase();
    if (
      cat.includes('cap') ||
      name.includes('cap') ||
      cat.includes('hat') ||
      name.includes('hat') ||
      cat.includes('headwear') ||
      sz === 'OS' ||
      sz === 'ONE SIZE' ||
      sz === 'FREE SIZE' ||
      sz === 'REGULAR'
    ) {
      return false;
    }
    const sizes = getAvailableSizesForItem(item);
    return sizes && sizes.length > 1;
  };

  const handleOpenChangeSize = (item) => {
    setSizeModalItem(item);
    setIsSizeModalMounted(true);
    if (sizeTimerRef.current) clearTimeout(sizeTimerRef.current);
    sizeTimerRef.current = setTimeout(() => {
      setIsSizeBackdropVisible(true);
      setIsSizeModalVisible(true);
    }, 20);
  };

  const handleCloseChangeSize = () => {
    setIsSizeBackdropVisible(false);
    setIsSizeModalVisible(false);
    if (sizeTimerRef.current) clearTimeout(sizeTimerRef.current);
    sizeTimerRef.current = setTimeout(() => {
      setIsSizeModalMounted(false);
      setSizeModalItem(null);
    }, 300);
  };

  const handleSelectNewSize = (newSize) => {
    if (!sizeModalItem) return;
    const prod = getProductForCartItem(sizeModalItem);
    if (!isCartItemPreOrder(sizeModalItem) && prod?.inStock !== false && prod?.sizeStock && typeof prod.sizeStock === 'object' && newSize in prod.sizeStock) {
      if (Number(prod.sizeStock[newSize] || 0) <= 0) {
        alert(`Size ${newSize} is currently out of stock.`);
        return;
      }
    }
    const oldSize = sizeModalItem.size;
    const itemId = sizeModalItem.id || sizeModalItem.productId;
    updateItemSize(itemId, oldSize, newSize);
    setCartItems(getCartItems());
    handleCloseChangeSize();
  };

  const handleOpenRemoveModal = (item) => {
    setRemoveModalItem(item);
    setIsRemoveModalMounted(true);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    removeTimerRef.current = setTimeout(() => {
      setIsRemoveBackdropVisible(true);
      setIsRemoveModalVisible(true);
    }, 20);
  };

  const handleCloseRemoveModal = () => {
    setIsRemoveBackdropVisible(false);
    setIsRemoveModalVisible(false);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    removeTimerRef.current = setTimeout(() => {
      setIsRemoveModalMounted(false);
      setRemoveModalItem(null);
    }, 300);
  };

  const handleConfirmRemove = () => {
    if (!removeModalItem) return;
    const targetId = removeModalItem.id || removeModalItem.productId;
    const targetSize = removeModalItem.size;
    const removeKey = `${targetId}::${targetSize}`;

    handleCloseRemoveModal();
    setRemovingItemKey(removeKey);

    if (slideRemoveTimerRef.current) clearTimeout(slideRemoveTimerRef.current);
    slideRemoveTimerRef.current = setTimeout(() => {
      removeFromCart(targetId, targetSize);
      setCartItems(getCartItems());
      setRemovingItemKey((prev) => (prev === removeKey ? null : prev));
    }, 360);
  };

  const handleOpenSizeGuide = () => {
    setIsSizeGuideMounted(true);
    if (sizeGuideTimerRef.current) clearTimeout(sizeGuideTimerRef.current);
    sizeGuideTimerRef.current = setTimeout(() => {
      setIsSizeGuideVisible(true);
    }, 20);
  };

  const handleCloseSizeGuide = () => {
    setIsSizeGuideVisible(false);
    if (sizeGuideTimerRef.current) clearTimeout(sizeGuideTimerRef.current);
    sizeGuideTimerRef.current = setTimeout(() => {
      setIsSizeGuideMounted(false);
    }, 300);
  };

  // Shipping Address Form State
  const [address, setAddress] = useState({
    firstName: '',
    lastName: '',
    name: '',
    mobile: '',
    email: '',
    pincode: '',
    houseNo: '',
    street: '',
    roadArea: '',
    landmark: '',
    city: '',
    state: 'Maharashtra',
    deliveryEtd: '',
  });

  // Address Sheet modal state with smooth slide-up animation from below
  const [isAddressSheetMounted, setIsAddressSheetMounted] = useState(false);
  const [isAddressSheetVisible, setIsAddressSheetVisible] = useState(false);
  const addressSheetTimerRef = useRef(null);

  const openAddressSheet = () => {
    if (addressSheetTimerRef.current) clearTimeout(addressSheetTimerRef.current);
    if (address.email) setAddrEmail(address.email);
    setIsAddressSheetMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsAddressSheetVisible(true);
      });
    });
  };

  const closeAddressSheet = () => {
    setIsAddressSheetVisible(false);
    addressSheetTimerRef.current = setTimeout(() => {
      setIsAddressSheetMounted(false);
    }, 320);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isAddressSheetMounted) {
        closeAddressSheet();
      }
    };
    if (isAddressSheetMounted) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      if (addressSheetTimerRef.current) clearTimeout(addressSheetTimerRef.current);
    };
  }, [isAddressSheetMounted]);

  const [addrPincode, setAddrPincode] = useState('');
  const [isPincodeFocused, setIsPincodeFocused] = useState(false);
  const [isPincodeLoading, setIsPincodeLoading] = useState(false);
  const [detectedCity, setDetectedCity] = useState('');
  const [detectedState, setDetectedState] = useState('');
  const [pincodeServiceable, setPincodeServiceable] = useState(null);
  const [deliveryEtd, setDeliveryEtd] = useState('');
  const [addrHouseNo, setAddrHouseNo] = useState('');
  const [addrRoadArea, setAddrRoadArea] = useState('');
  const [addrName, setAddrName] = useState('');
  const [addrMobile, setAddrMobile] = useState('');
  const [addrEmail, setAddrEmail] = useState('');
  const [addrFocusedField, setAddrFocusedField] = useState(null);
  const [addrErrors, setAddrErrors] = useState({ houseNo: false, roadArea: false, pincode: false });

  // Accordion states in Address / Payment steps
  const [isDeliveryEstimateOpen, setIsDeliveryEstimateOpen] = useState(false);
  const [isPriceDetailsOpen, setIsPriceDetailsOpen] = useState(true);
  const [isPaymentPriceDetailsOpen, setIsPaymentPriceDetailsOpen] = useState(true);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'emi'
  const [selectedPaymentAccordion, setSelectedPaymentAccordion] = useState('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay'); // 'gpay' | 'phonepe' | 'paytm' | 'other'
  const [selectedBank, setSelectedBank] = useState('AXIS');
  const [upiId, setUpiId] = useState('');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [hasVotedCod, setHasVotedCod] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const getOrCreateCodVoterId = () => {
    if (typeof window === 'undefined') return '';
    try {
      let id = localStorage.getItem('aw_cod_voter_id');
      if (!id) {
        id = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('aw_cod_voter_id', id);
      }
      return id;
    } catch {
      return '';
    }
  };

  // Restore local vote flag & check prior vote across devices by email, mobile, or voterId
  useEffect(() => {
    let active = true;
    let timer = null;
    try {
      if (localStorage.getItem('aw_cod_voted') === '1') {
        timer = setTimeout(() => {
          if (active) setHasVotedCod(true);
        }, 0);
        return () => {
          active = false;
          if (timer) clearTimeout(timer);
        };
      }
    } catch {}
    if (checkoutStep !== 'payment') return;
    const email = address.email || addrEmail || '';
    const mobile = address.mobile || '';
    const voterId = getOrCreateCodVoterId();
    if (!email && !mobile && !voterId) return;

    const qs = new URLSearchParams();
    if (email) qs.set('email', email);
    if (mobile) qs.set('mobile', mobile);
    if (voterId) qs.set('voterId', voterId);

    fetch(`/api/cod-vote?${qs.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.voted) {
          setHasVotedCod(true);
          try {
            localStorage.setItem('aw_cod_voted', '1');
          } catch {}
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [checkoutStep, address.email, addrEmail, address.mobile]);

  // Sync cart & profile on mount
  useEffect(() => {
    const syncCart = () => {
      setCartItems(getCartItems());
      setIsLoaded(true);
    };

    const loadUserProfile = () => {
      try {
        const storedAddress = localStorage.getItem('sonu_shipping_address') || localStorage.getItem('aw_shipping_address');
        if (storedAddress) {
          try {
            const parsed = JSON.parse(storedAddress);
            const validEtd = isFutureDeliveryEtd(parsed.deliveryEtd) ? parsed.deliveryEtd : '';
            setAddress((prev) => ({
              ...prev,
              ...parsed,
              name: parsed.name || `${parsed.firstName || ''} ${parsed.lastName || ''}`.trim() || prev.name,
              landmark: parsed.landmark || '',
              houseNo: parsed.houseNo || '',
              street: parsed.street || parsed.roadArea || '',
              roadArea: parsed.roadArea || parsed.street || '',
              city: parsed.city || '',
              state: parsed.state || prev.state || 'Maharashtra',
              pincode: parsed.pincode || '',
              mobile: parsed.mobile || prev.mobile || '',
              email: parsed.email || prev.email || '',
              deliveryEtd: validEtd,
            }));
            setAddrPincode(parsed.pincode || '');
            setAddrHouseNo(parsed.houseNo || '');
            setAddrRoadArea(parsed.roadArea || parsed.street || '');
            setAddrName(parsed.name || `${parsed.firstName || ''} ${parsed.lastName || ''}`.trim() || '');
            setAddrMobile(parsed.mobile || '');
            setAddrEmail(parsed.email || localStorage.getItem('aw_user_email') || localStorage.getItem('sonu_user_email') || '');
            setDetectedCity(parsed.city || '');
            setDetectedState(parsed.state || '');
            setDeliveryEtd(validEtd);
            return {
              hasValidAddress: Boolean(parsed.pincode && (parsed.houseNo || parsed.street || parsed.roadArea)),
              savedPincode: parsed.pincode || '',
            };
          } catch (e) {
            console.error('Error parsing stored address:', e);
          }
        }
      } catch (err) {
        // ignore
      }
      return { hasValidAddress: false, savedPincode: '' };
    };

    syncCart();
    const { hasValidAddress: hasSavedValidAddress, savedPincode } = loadUserProfile();
    if (/^\d{6}$/.test(savedPincode)) {
      fetchShiprocketEtd(savedPincode, { syncSavedAddress: true });
    }
    if (initialStep === 'address' && getCartItems().length > 0 && !hasSavedValidAddress) {
      openAddressSheet();
    }

    window.addEventListener('cart-updated', syncCart);
    window.addEventListener('storage', syncCart);

    return () => {
      window.removeEventListener('cart-updated', syncCart);
      window.removeEventListener('storage', syncCart);
    };
  }, []);

  // Update dynamic document title
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (checkoutStep === 'bag') {
        document.title = 'Bag | Aesthetx Ways';
      } else if (checkoutStep === 'address' || checkoutStep === 'payment') {
        document.title = 'Checkout | Aesthetx Ways';
      } else if (checkoutStep === 'confirmation') {
        document.title = 'Order Confirmed | Aesthetx Ways';
      }
    }
  }, [checkoutStep]);

  const totalQuantity = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const subtotal = cartItems.reduce(
    (acc, item) => acc + (item.priceNumber || item.price || 0) * (item.quantity || 1),
    0
  );
  const shippingCharge = cartItems.length === 0 ? 0 : (subtotal > 2499 ? 129 : 79);
  const grandTotal = subtotal + shippingCharge;
  const hasPreOrder = cartItems.some((item) => isCartItemPreOrder(item));
  const resolvedDeliveryEtd = hasPreOrder
    ? PRE_ORDER_DELIVERY_LABEL
    : isFutureDeliveryEtd(address.deliveryEtd)
      ? address.deliveryEtd
      : getFallbackDeliveryDate();

  const toggleWishlist = (key) => {
    setWishlist((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const persistRefreshedEtd = (etd, city, state) => {
    setAddress((prev) => {
      const updated = {
        ...prev,
        deliveryEtd: etd,
        ...(city ? { city } : {}),
        ...(state ? { state } : {}),
      };
      try {
        localStorage.setItem('aw_shipping_address', JSON.stringify(updated));
        localStorage.setItem('sonu_shipping_address', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Real-time Delhivery / Postal PIN lookup
  const fetchShiprocketEtd = async (code, { syncSavedAddress = false } = {}) => {
    setIsPincodeLoading(true);
    try {
      const res = await fetch(`/api/shiprocket/serviceability?pincode=${code}`);
      const json = await res.json();
      if (json.success && json.data) {
        if (json.data.deliverable) {
          const nextEtd = isFutureDeliveryEtd(json.data.etd)
            ? json.data.etd
            : getFallbackDeliveryDate(Number(json.data.estimatedDays) || 6);
          setDetectedCity(json.data.city || '');
          setDetectedState(json.data.state || '');
          setDeliveryEtd(nextEtd);
          setPincodeServiceable(true);
          if (syncSavedAddress) persistRefreshedEtd(nextEtd, json.data.city, json.data.state);
        } else {
          setDetectedCity(json.data.city || '');
          setDetectedState(json.data.state || '');
          setDeliveryEtd('');
          setPincodeServiceable(false);
        }
      } else {
        // Fallback to Postal API
        const postRes = await fetch(`https://api.postalpincode.in/pincode/${code}`);
        if (postRes.ok) {
          const postData = await postRes.json();
          const po = postData?.[0]?.PostOffice?.[0];
          if (po) {
            const nextEtd = getFallbackDeliveryDate();
            setDetectedCity(po.District || po.Block || '');
            setDetectedState(po.State || '');
            setDeliveryEtd(nextEtd);
            setPincodeServiceable(true);
            if (syncSavedAddress) persistRefreshedEtd(nextEtd, po.District || po.Block, po.State);
          } else {
            setPincodeServiceable(false);
          }
        } else {
          setPincodeServiceable(false);
        }
      }
    } catch (err) {
      console.error('Delhivery serviceability error:', err);
      setPincodeServiceable(false);
    } finally {
      setIsPincodeLoading(false);
    }
  };

  const handlePincodeChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setAddrPincode(val);
    setAddrErrors((prev) => ({ ...prev, pincode: false }));

    if (val.length === 6) {
      fetchShiprocketEtd(val);
    } else {
      setDeliveryEtd('');
      setDetectedCity('');
      setDetectedState('');
      setPincodeServiceable(null);
    }
  };

  const hasSavedAddress = () => {
    if (address?.pincode && (address?.houseNo || address?.street || address?.roadArea)) {
      return true;
    }
    try {
      const stored = typeof window !== 'undefined' ? (localStorage.getItem('aw_shipping_address') || localStorage.getItem('sonu_shipping_address')) : null;
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.pincode && (parsed?.houseNo || parsed?.street || parsed?.roadArea)) {
          return true;
        }
      }
    } catch (err) {}
    return false;
  };

  const handleSaveDeliveryAddress = (e) => {
    e?.preventDefault();
    const errors = {
      pincode: !addrPincode || addrPincode.length !== 6,
      houseNo: !addrHouseNo.trim(),
      roadArea: !addrRoadArea.trim(),
    };

    if (errors.pincode || errors.houseNo || errors.roadArea) {
      setAddrErrors(errors);
      return;
    }

    const finalName = addrName.trim() || address.name || 'Valued Customer';
    const finalMobile = addrMobile.trim() || address.mobile || '7033769997';
    const finalEmail = addrEmail.trim() || address.email || '';

    const shippingAddress = {
      firstName: finalName.split(' ')[0] || 'Valued',
      lastName: finalName.split(' ').slice(1).join(' ') || 'Customer',
      name: finalName,
      mobile: finalMobile,
      email: finalEmail,
      pincode: addrPincode.trim(),
      city: detectedCity || address.city || 'Patna',
      state: detectedState || address.state || 'Bihar',
      houseNo: addrHouseNo.trim(),
      street: addrRoadArea.trim(),
      roadArea: addrRoadArea.trim(),
      landmark: '',
      deliveryEtd: isFutureDeliveryEtd(deliveryEtd) ? deliveryEtd : getFallbackDeliveryDate(),
    };

    try {
      localStorage.setItem('aw_shipping_address', JSON.stringify(shippingAddress));
      localStorage.setItem('sonu_shipping_address', JSON.stringify(shippingAddress));
      localStorage.setItem('aw_user_mobile', finalMobile);
      localStorage.setItem('sonu_user_mobile', finalMobile);
      localStorage.setItem('aw_user_name', finalName);
      localStorage.setItem('sonu_user_name', finalName);
      if (finalEmail) {
        localStorage.setItem('aw_user_email', finalEmail);
        localStorage.setItem('sonu_user_email', finalEmail);
      }
    } catch (err) {
      console.error('Error saving address to localStorage:', err);
    }

    setAddress(shippingAddress);
    closeAddressSheet();

    // First time flow: directly open payment options without opening "Select address and pay"
    goToStep('payment');
  };

  // Step 1: "Proceed to Pay" in Bag
  const handleProceedToBuy = () => {
    if (cartItems.length === 0) return;

    if (hasSavedAddress()) {
      // From second time: directly move to "Select address and pay" with smooth fade
      goToStep('address');
    } else {
      // First time: stay in bag and open delivery address modal with slide-up animation
      openAddressSheet();
    }
  };

  // Step 2 -> Step 3: Proceed to Payment (Directly opens "Select payment option")
  const handleProceedToPayment = (e) => {
    e?.preventDefault();

    // Verify stock for all non-pre-order items in bag before proceeding
    for (const item of cartItems) {
      if (isCartItemPreOrder(item)) continue;
      const prod = getProductForCartItem(item);
      if (prod) {
        if (prod.inStock === false) {
          alert(`"${item.name}" is currently out of stock and not open for pre-order. Please remove it from your bag to proceed.`);
          return;
        }
        if (prod.sizeStock && typeof prod.sizeStock === 'object' && item.size in prod.sizeStock) {
          if (Number(prod.sizeStock[item.size] || 0) <= 0) {
            alert(`Size "${item.size}" of "${item.name}" is currently out of stock. Please change the size or remove it from your bag to proceed.`);
            return;
          }
        }
      }
    }

    let currentAddress = address;
    if (!currentAddress?.pincode) {
      try {
        const stored = typeof window !== 'undefined' ? (localStorage.getItem('aw_shipping_address') || localStorage.getItem('sonu_shipping_address')) : null;
        if (stored) {
          currentAddress = JSON.parse(stored);
          setAddress(currentAddress);
        }
      } catch (err) {
        console.error('Error retrieving address from localStorage:', err);
      }
    }

    if (!currentAddress?.pincode) {
      openAddressSheet();
      return;
    }

    goToStep('payment');
  };

  const handleVoteCod = () => {
    if (hasVotedCod) return;
    try {
      if (localStorage.getItem('aw_cod_voted') === '1') {
        setHasVotedCod(true);
        return;
      }
      localStorage.setItem('aw_cod_voted', '1');
    } catch {}
    setHasVotedCod(true);

    const voterId = getOrCreateCodVoterId();
    fetch('/api/cod-vote', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        voterId,
        items: cartItems,
        orderTotal: grandTotal,
        shippingFee: shippingCharge,
        customerDetails: {
          name: address.name || `${address.firstName || ''} ${address.lastName || ''}`.trim() || 'Guest Shopper',
          mobile: address.mobile || '',
          email: address.email || addrEmail || '',
          houseNo: address.houseNo || '',
          street: address.street || address.roadArea || '',
          roadArea: address.roadArea || address.street || '',
          city: address.city || '',
          state: address.state || '',
          pincode: address.pincode || '',
        },
      }),
    }).catch((err) => {
      console.error('Background COD vote request failed:', err);
    });
  };

  // Helper to load Razorpay checkout script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Step 3 -> Step 4: Open Razorpay Gateway & Complete Order
  const handlePlaceOrder = async () => {
    if (isPlacingOrder) return;
    setIsPlacingOrder(true);

    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        alert('Could not load payment gateway. Please check your internet connection.');
        setIsPlacingOrder(false);
        return;
      }

      // 1. Create order on backend via Razorpay Orders API
      const isPartialCod = paymentMethod === 'partial_cod';
      const chargeAmount = isPartialCod ? 200 : grandTotal;

      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: chargeAmount,
          items: cartItems,
          notes: {
            customerName: address.name || 'Customer',
            customerEmail: address.email || addrEmail || '',
            contact: address.mobile || '',
            address: `${address.houseNo || ''}, ${address.street || address.roadArea || ''}, ${address.city || ''} - ${address.pincode || ''}`,
            method: paymentMethod,
            shippingCharge,
            isPartialCod,
            advancePaid: isPartialCod ? 200 : grandTotal,
            balanceDue: isPartialCod ? Math.max(0, grandTotal - 200) : 0,
            orderTotal: grandTotal,
          },
        }),
      });

      const orderData = await res.json();
      if (!res.ok || (!orderData.orderId && !orderData.id)) {
        throw new Error(orderData.error || orderData.message || 'Failed to create payment order');
      }

      const orderId = orderData.orderId || orderData.id;
      const displayName = address.name || 'Customer';
      const displayContact = (address.mobile || '7033769997').replace(/\D/g, '').slice(-10);
      const displayEmail = address.email || addrEmail || '';

      // Sequence blocks to always show full detailed payment options (exact from Sonu)
      const sequenceMap = {
        card: ['block.cards', 'block.upi', 'block.netbanking', 'block.wallets_emi'],
        netbanking: ['block.netbanking', 'block.cards', 'block.upi', 'block.wallets_emi'],
        emi: ['block.wallets_emi', 'block.cards', 'block.upi', 'block.netbanking'],
        upi: ['block.upi', 'block.cards', 'block.netbanking', 'block.wallets_emi'],
        partial_cod: ['block.upi', 'block.cards', 'block.netbanking', 'block.wallets_emi'],
      };
      const activeSequence = sequenceMap[paymentMethod] || sequenceMap.card;

      // 2. Configure and open Razorpay modal with full options (exact from Sonu)
      const options = {
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount || Math.round(chargeAmount * 100),
        currency: orderData.currency || 'INR',
        name: 'AESTHETX WAYS',
        description: isPartialCod
          ? `₹200 Advance for COD Order (${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'})`
          : `Order Payment (${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'})`,
        image: 'https://aesthetxways.com/logo.jpg',
        order_id: orderId,
        one_click_checkout: false,
        remember_customer: false,
        prefill: {
          name: displayName,
          email: displayEmail,
          contact: displayContact,
        },
        notes: {
          contact: displayContact,
          address: `${address.houseNo || ''}, ${address.street || address.roadArea || ''}, ${address.city || ''} - ${address.pincode || ''}`,
          method: paymentMethod,
        },
        config: {
          display: {
            blocks: {
              cards: {
                name: 'Cards (Credit / Debit)',
                instruments: [{ method: 'card' }],
              },
              upi: {
                name: 'UPI / QR (Google Pay, PhonePe, Paytm)',
                instruments: [{ method: 'upi' }],
              },
              netbanking: {
                name: 'Net Banking (All Indian Banks)',
                instruments: [{ method: 'netbanking' }],
              },
              wallets_emi: {
                name: 'Wallets & EMI Options',
                instruments: [
                  { method: 'wallet' },
                  { method: 'emi' },
                  { method: 'paylater' },
                ],
              },
            },
            sequence: activeSequence,
            preferences: {
              show_default_blocks: true,
            },
          },
        },
        theme: {
          color: '#111111',
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            setIsPlacingOrder(false);
          },
        },
        handler: async function (response) {
          const placedOrderId = Math.floor(100000 + Math.random() * 900000).toString();
          let confirmedOrderId = placedOrderId;
          const userEmail = address.email || addrEmail || '';

          // Save confirmed order to backend
          try {
            const apiRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                items: cartItems.map((item) => ({
                  productId: item.productId || item.id,
                  name: item.name,
                  price: item.priceNumber || item.price,
                  quantity: item.quantity || 1,
                  size: item.size || 'OS',
                  image: item.image || item.mainImage,
                  ...(isCartItemPreOrder(item) ? { isPreOrder: true } : {}),
                })),
                customerDetails: {
                  fullName: displayName,
                  name: displayName,
                  email: userEmail,
                  phone: displayContact,
                  mobile: displayContact,
                  houseNo: address.houseNo || addrHouseNo || '',
                  flatNo: address.flatNo || address.houseNo || addrHouseNo || '',
                  street: address.street || address.roadArea || addrRoadArea || '',
                  roadArea: address.roadArea || addrRoadArea || '',
                  landmark: address.landmark || '',
                  address: [address.houseNo || addrHouseNo, address.street || address.roadArea || addrRoadArea].filter(Boolean).join(', '),
                  city: address.city || detectedCity || 'Patna',
                  state: address.state || detectedState || 'Bihar',
                  pincode: address.pincode || addrPincode || '800001',
                  deliveryEtd: resolvedDeliveryEtd,
                },
                paymentMethod,
                orderTotal: grandTotal,
                advancePaid: isPartialCod ? 200 : grandTotal,
                balanceDue: isPartialCod ? Math.max(0, grandTotal - 200) : 0,
                shippingFee: shippingCharge,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            if (apiRes.ok) {
              const apiJson = await apiRes.json();
              if (apiJson.orderNumber) {
                confirmedOrderId = String(apiJson.orderNumber);
              }
            }
          } catch (dbErr) {
            console.error('Order save error:', dbErr);
          }

          const confirmedData = {
            orderId: confirmedOrderId,
            orderNumber: confirmedOrderId,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
            items: cartItems.map((it) => ({
              ...it,
              ...(isCartItemPreOrder(it) ? { isPreOrder: true } : {}),
            })),
            isPreOrder: cartItems.some((it) => isCartItemPreOrder(it)),
            subtotal,
            shippingFee: shippingCharge,
            totalAmount: grandTotal,
            advancePaid: isPartialCod ? 200 : grandTotal,
            balanceDue: isPartialCod ? Math.max(0, grandTotal - 200) : 0,
            address: { ...address },
            customer: {
              name: displayName,
              mobile: displayContact,
              email: userEmail,
              address: `${address.houseNo || ''}, ${address.street || address.roadArea || ''}`,
            },
            paymentMethod,
            placedAt: new Date().toISOString(),
            estimatedDelivery: resolvedDeliveryEtd,
          };

          // Save in localStorage for past orders view
          try {
            const pastOrders = JSON.parse(localStorage.getItem('aw_orders') || localStorage.getItem('sonu_orders') || '[]');
            pastOrders.unshift(confirmedData);
            localStorage.setItem('aw_orders', JSON.stringify(pastOrders));
            localStorage.setItem('sonu_orders', JSON.stringify(pastOrders));
          } catch (err) {
            // ignore
          }

          setConfirmedOrder(confirmedData);
          setIsPlacingOrder(false);
          goToStep('confirmation', () => {
            clearCart();
          });
        },
      };

      const rzpInstance = new window.Razorpay(options);
      rzpInstance.on('payment.failed', function (response) {
        setIsPlacingOrder(false);
        alert(`Payment failed: ${response.error?.description || 'Transaction declined'}`);
      });
      rzpInstance.open();
    } catch (err) {
      console.error('Razorpay checkout error:', err);
      setIsPlacingOrder(false);
      alert(err.message || 'Payment could not be initialized. Please try again.');
    }
  };

  // Loading spinner
  if (!isLoaded) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh] bg-white">
        <div className="w-6 h-6 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // STEP 4: ORDER SUCCESS / CONFIRMATION
  if (checkoutStep === 'confirmation' && confirmedOrder) {
    const isConfirmedPreOrder = Boolean(
      confirmedOrder.isPreOrder ||
        confirmedOrder.items?.some((it) => Boolean(it.isPreOrder || isCartItemPreOrder(it)))
    );

    return (
      <div className={`w-full max-w-[580px] mx-auto px-5 sm:px-6 pt-8 pb-16 font-['Helvetica_Now_Text',sans-serif] text-[#111111] bg-white min-h-[80vh] transition-opacity duration-300 ease-out ${
        isStepTransitioning ? 'opacity-0' : 'opacity-100'
      }`}>
        {/* Success Icon */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#008a00] flex items-center justify-center text-white mx-auto mb-4 shadow-sm">
            <svg
              className="w-8 h-8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1
            className="text-[26px] sm:text-[30px] font-bold tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
            style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
          >
            {isConfirmedPreOrder ? 'Thank you for your pre-order!' : 'Thank you for your order!'}
          </h1>
          <p className="text-[14px] text-[#707072] mt-1.5 font-normal">
            {isConfirmedPreOrder ? 'Pre-Order ID: ' : 'Order ID: '}
            <strong className="text-[#111111] font-semibold">{confirmedOrder.orderId}</strong>
          </p>
          {isConfirmedPreOrder && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full  text-[#b07800] text-[11px] font-bold uppercase tracking-[0.14em]">
            Reserved
            </div>
          )}
        </div>

        {/* Order Details Card */}
        <div className=" rounded-[16px] p-2 mt-8 bg-white  space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#f0f0f0]">
            <div>
              <p className="text-[13px] text-[#707072]">Estimated Delivery</p>
              <p className="text-[15px] font-bold text-[#111111] mt-0.5">
                {isConfirmedPreOrder ? PRE_ORDER_DELIVERY_LABEL : confirmedOrder.estimatedDelivery}
              </p>
            </div>
            <div className="text-right">
              {(() => {
                const method = (confirmedOrder.paymentMethod || confirmedOrder.payment?.method || '').toLowerCase();
                const isPartial = method === 'partial_cod' || method === 'cod' || (Number(confirmedOrder.advancePaid) > 0 && Number(confirmedOrder.advancePaid) < Number(confirmedOrder.totalAmount));
                const paid = Number(confirmedOrder.advancePaid ?? 200);
                const remaining = Number(confirmedOrder.balanceDue ?? Math.max(0, (confirmedOrder.totalAmount || 0) - paid));

                if (isPartial) {
                  return (
                    <div className="space-y-1 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-[12px] text-[#707072]">Total Paid:</span>
                        <span className="text-[14px] font-bold text-[#008a00]">₹{paid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-[12px] text-amber-900 font-medium">Remaining:</span>
                        <span className="text-[14px] font-bold text-amber-900">₹{remaining.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div>
                    <p className="text-[13px] text-[#707072]">Total Paid</p>
                    <p className="text-[16px] font-bold text-[#008a00] mt-0.5">
                      ₹{confirmedOrder.totalAmount?.toLocaleString('en-IN')}
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>

          <div>
            <p className="text-[13px] text-[#707072]">Delivery Address</p>
            <p className="text-[14px] font-medium text-[#111111] mt-1">
              {confirmedOrder.address?.name || confirmedOrder.address?.firstName}
            </p>
            <p className="text-[13px] text-[#707072] leading-relaxed">
              {confirmedOrder.address?.houseNo}, {confirmedOrder.address?.street || confirmedOrder.address?.roadArea}, {confirmedOrder.address?.city} - {confirmedOrder.address?.pincode}
            </p>
          </div>

          <div className="pt-3 border-t border-[#f0f0f0]">
            <p className="text-[13px] text-[#707072] mb-3">
              {isConfirmedPreOrder
                ? `Pre-Order Items (${confirmedOrder.items?.length})`
                : `Items Purchased (${confirmedOrder.items?.length})`}
            </p>
            <div className="space-y-3">
              {confirmedOrder.items?.map((item, idx) => {
                const itemPreOrder = Boolean(item.isPreOrder || isCartItemPreOrder(item));
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded shrink-0 overflow-hidden bg-[#f5f5f5]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-contain ${itemPreOrder ? 'opacity-70 grayscale-[30%]' : ''}`}
                      />
                      {itemPreOrder && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-[1px] select-none pointer-events-none">
                          <span className="font-lovelo-black text-white text-[7px] font-extrabold tracking-[0.08em] text-center leading-tight">
                            Sold OUT
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13.5px] font-medium text-[#111111] truncate">{item.name}</p>
                      <p className="text-[12px] text-[#707072]">
                        Size: {item.size} • Qty: {item.quantity}
                        {itemPreOrder && (
                          <span className="text-[#b07800] font-medium"> • Pre-Order</span>
                        )}
                      </p>
                    </div>
                    <p className="text-[14px] font-bold text-[#111111]">₹{((item.priceNumber || item.price) * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/"
            className="w-full py-4 rounded-full bg-[#111111] hover:bg-black text-white text-[16px] font-medium text-center transition-all shadow-sm"
          >
            Continue Shopping
          </Link>
          <Link
            href="/orders"
            className="w-full py-3.5 rounded-full border border-[#111111] text-[#111111] text-[15px] font-medium text-center hover:bg-[#fafafa] transition-colors"
          >
            View Your Orders
          </Link>
        </div>
      </div>
    );
  }

  // EMPTY BAG SCREEN (When cart has 0 items)
  if (cartItems.length === 0 && checkoutStep !== 'confirmation') {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center select-none font-['Helvetica_Now_Text',sans-serif] bg-white">
        <div className="max-w-[440px] mx-auto flex flex-col items-center">
          <h1
            className="text-[26px] sm:text-[30px] font-medium text-[#111111] tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
            style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
          >
            Your bag is empty.
          </h1>
          <p
            className="text-[15px] sm:text-[16px] text-[#707072] mt-2 sm:mt-2.5 mb-8 font-normal font-['Helvetica_Now_Text',sans-serif]"
            style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
          >
            When you add products, they&apos;ll appear here.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-10 sm:px-12 py-3.5 sm:py-4 bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[15px] sm:text-[16px] font-medium rounded-full transition-all shadow-sm font-['Helvetica_Now_Text_Medium',sans-serif]"
            style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
          >
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  // STEP 2: SELECT ADDRESS & PAY (SONU EXACT DESIGN MATCH)
  if (checkoutStep === 'address') {
    const displayName =
      address.name ||
      `${address.firstName || ''} ${address.lastName || ''}`.trim() ||
      'Customer';
    const displayMobile = address.mobile || '';
    const displayPincode = address.pincode || '';
    const displayHouse = address.houseNo || '';
    const displayStreet = address.street || address.roadArea || '';
    const displayLandmark = address.landmark || '';
    const displayAddressLine = [displayHouse, displayStreet, displayLandmark].filter(Boolean).join(', ') || 'Address on file';
    const displayCity = (address.city || '').toUpperCase();
    const displayCityStatePin = displayCity ? `${displayCity} - ${displayPincode}` : displayPincode;

    return (
      <div className={`min-h-screen bg-white font-['Helvetica_Now_Text',sans-serif] text-[#111111] transition-opacity duration-300 ease-out ${
        isStepTransitioning ? 'opacity-0' : 'opacity-100'
      }`}>
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-30 bg-white border-b border-[#f0f0f0]">
          <div className="max-w-[480px] sm:max-w-[500px] mx-auto px-4 h-14 flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => goToStep('bag')}
              className="w-9 h-9 -ml-1.5 flex items-center justify-center text-[#111111] hover:text-[#707072] cursor-pointer transition-colors"
              aria-label="Back to Bag"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h1
              className="text-[18px] sm:text-[19px] font-bold text-[#111111] tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Select Address & Pay
            </h1>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="max-w-[480px] sm:max-w-[500px] mx-auto px-4 pt-4 pb-32 sm:pb-36 space-y-5">
          {/* 1. Address Summary Card */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 sm:p-5 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)]">
            <h2
              className="text-[15px] sm:text-[16px] font-bold text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Deliver to {displayName}, {displayPincode}
            </h2>

            <div className="text-[13px] sm:text-[13.5px] text-[#707072] mt-2 space-y-0.5 leading-relaxed font-['Helvetica_Now_Text',sans-serif]">
              <p className="line-clamp-2">{displayAddressLine}...</p>
              <p>{displayCityStatePin}</p>
              <p>+91-{displayMobile}</p>
            </div>

            <button
              type="button"
              onClick={() => openAddressSheet()}
              className="w-full py-3 mt-4 rounded-full border border-[#111111] text-[14px] font-medium text-[#111111] bg-white hover:bg-[#f7f7f7] active:scale-[0.99] transition-all cursor-pointer font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Change or Add Address
            </button>
          </div>

          {/* 2. Offers for you */}
          <div>
            <div className="flex items-center justify-between pb-2">
              <h2
                className="text-[16px] sm:text-[17px] font-bold text-[#111111] font-['Helvetica_Now_Text_Medium',sans-serif]"
                style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
              >
                Offers for you
              </h2>
              <button
                type="button"
                className="text-[13px] font-medium text-[#111111] hover:underline cursor-pointer font-['Helvetica_Now_Text_Medium',sans-serif]"
                style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
              >
                View all
              </button>
            </div>

            <div className="border border-[#e5e5e5] rounded-[14px] p-4 bg-white flex items-center justify-between shadow-[0_1px_4px_rgba(0,0,0,0.02)]">
              <div>
               
                <p
                  className="text-[14px] sm:text-[14.5px] font-bold text-[#111111] mt-1.5 font-['Helvetica_Now_Text_Medium',sans-serif]"
                  style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                >
                No Offers Available 😔
                </p>
              </div>
              
            </div>
          </div>

          {/* 3. Order Information */}
          <div>
            <h2
              className="text-[16px] sm:text-[17px] font-bold text-[#111111] pb-2.5 font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Order Information
            </h2>

            <div className="space-y-3">
              {/* Accordion 1: Delivery Estimate */}
              <div className="border border-[#e5e5e5] rounded-[14px] bg-white overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.02)]">
                <button
                  type="button"
                  onClick={() => setIsDeliveryEstimateOpen(!isDeliveryEstimateOpen)}
                  className="w-full p-4 flex items-center justify-between text-left cursor-pointer hover:bg-[#fafafa] transition-colors"
                >
                  <span
                    className="text-[15px] font-bold text-[#111111] font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    Delivery Estimate
                  </span>
                  <svg
                    className={`w-4 h-4 text-[#111111] transition-transform duration-200 ${
                      isDeliveryEstimateOpen ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {renderAccordionBody(
                  isDeliveryEstimateOpen,
                  <div className="px-4 pb-2.5 pt-2 border-t border-[#f0f0f0] text-[13px] text-[#707072] space-y-0">
                    <div className="flex items-center gap-0 text-[#111111]">
                      <span>
                        {hasPreOrder ? 'Expected delivery within ' : 'Expected delivery by '}
                        <strong className="font-semibold text-[#111111]">
                          {resolvedDeliveryEtd}
                        </strong>
                      </span>
                    </div>
                    <p className="text-[12px] text-[#8d8d8d] ">
                      shipping across India via Delhivery
                    </p>
                  </div>
                )}
              </div>

              {/* Accordion 2: Price Details */}
              <div className="border border-[#e5e5e5] rounded-[14px] bg-white overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.02)]">
                <button
                  type="button"
                  onClick={() => setIsPriceDetailsOpen(!isPriceDetailsOpen)}
                  className="w-full p-4 flex items-center justify-between text-left cursor-pointer hover:bg-[#fafafa] transition-colors"
                >
                  <span
                    className="text-[15px] font-bold text-[#111111] font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    Price Details
                  </span>
                  <svg
                    className={`w-4 h-4 text-[#111111] transition-transform duration-200 ${
                      isPriceDetailsOpen ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                </button>

                {renderAccordionBody(
                  isPriceDetailsOpen,
                  <div className="px-4 pb-4 pt-1 border-t border-[#f0f0f0] space-y-2.5 text-[13.5px]">
                    <div className="flex justify-between items-center text-[#707072]">
                      <span>Bag Total</span>
                      <span className="text-[#111111] font-medium">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[#707072]">
                      <span>Shipping Charges</span>
                      <span className="text-[#111111] font-medium">₹{shippingCharge}</span>
                    </div>
                    <div className="border-b border-[#f0f0f0] my-2" />
                    <div className="flex justify-between items-center text-[15px] font-bold text-[#111111]">
                      <span
                        className="font-['Helvetica_Now_Text_Medium',sans-serif]"
                        style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                      >
                        You Pay
                      </span>
                      <span
                        className="font-['Helvetica_Now_Text_Medium',sans-serif]"
                        style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                      >
                        ₹{grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Footer Note */}
          <div className="pt-2 pb-6">
            <p
              className="text-center text-[12.5px] text-[#8d8d8d] font-normal font-['Helvetica_Now_Text',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text', sans-serif" }}
            >
              Powered by Flowify Agency
            </p>
          </div>
        </div>

        {/* Fixed Bottom Bar: Proceed to Pay */}
        <div className={`fixed bottom-0 left-0 right-0 z-[100] bg-white/95 backdrop-blur-md border-t border-[#e5e5e5] h-[84px] sm:h-[88px] flex items-center px-4 sm:px-6 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] transition-opacity duration-300 ease-out ${
          isStepTransitioning ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}>
          <div className="max-w-[480px] sm:max-w-[500px] mx-auto w-full">
            <button
              type="button"
              onClick={handleProceedToPayment}
              className="w-full py-4 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[16px] font-medium transition-all shadow-sm cursor-pointer font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Proceed to Pay
            </button>
          </div>
        </div>

        {/* Address Sheet Modal (No Login Step) */}
        {renderAddressSheet()}
      </div>
    );
  }

  // STEP 3: PAYMENT METHOD SELECTION (SONU EXACT DESIGN MATCH)
  if (checkoutStep === 'payment') {
    const popularBanks = [
      { id: 'AXIS', name: 'AXIS', icon: '/images/payments/bank-axis.svg' },
      { id: 'HDFC', name: 'HDFC', icon: '/images/payments/bank-hdfc.svg' },
      { id: 'ICICI', name: 'ICICI', icon: '/images/payments/bank-icici.svg' },
      { id: 'KOTAK', name: 'KOTAK', icon: '/images/payments/bank-kotak.svg' },
      { id: 'SBI', name: 'SBI', icon: '/images/payments/bank-sbi.svg' },
      { id: 'YES', name: 'YES', icon: '/images/payments/bank-yes.svg' },
      { id: 'Other', name: 'Other Bank', icon: '/images/payments/bank-other.svg' },
    ];

    return (
      <div className={`min-h-screen bg-white font-['Helvetica_Now_Text',sans-serif] text-[#111111] transition-opacity duration-300 ease-out ${
        isStepTransitioning ? 'opacity-0' : 'opacity-100'
      }`}>
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-30 bg-white border-b border-[#f0f0f0]">
          <div className="max-w-[480px] sm:max-w-[500px] mx-auto px-4 h-14 flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => goToStep('address')}
              className="w-9 h-9 -ml-1.5 flex items-center justify-center text-[#111111] hover:text-[#707072] cursor-pointer transition-colors"
              aria-label="Back to Address"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h1
              className="text-[18px] sm:text-[19px] font-bold text-[#111111] tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Select payment option
            </h1>
          </div>
        </div>

        {/* Content Container */}
        <div className="max-w-[480px] sm:max-w-[500px] mx-auto px-4 pt-5 pb-24 space-y-3.5">
          {/* Option 1: UPI */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-all">
            <div
              onClick={() => {
                setPaymentMethod('upi');
                setSelectedPaymentAccordion(selectedPaymentAccordion === 'upi' ? '' : 'upi');
              }}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                  <img
                    src="/images/payments/upi.svg"
                    alt="UPI"
                    className="w-6 h-6 object-contain"
                  />
                </span>
                <div>
                  <p
                    className="text-[16px] font-bold text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    UPI
                  </p>
                  <p className="text-[13px] text-[#707072] mt-0.5">
                    Google Pay, PhonePe, Paytm & more
                  </p>
                </div>
              </div>
              {renderPaymentCaret(selectedPaymentAccordion === 'upi')}
            </div>

            {renderAccordionBody(
              selectedPaymentAccordion === 'upi',
              <div className="mt-4 pt-3 border-t border-[#f0f0f0]">
                {/* 4 UPI Apps Grid */}
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {/* Google Pay */}
                  <div
                    onClick={() => setSelectedUpiApp('gpay')}
                    className="flex flex-col items-center cursor-pointer select-none group"
                  >
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[14px] bg-white flex items-center justify-center p-2.5 transition-all ${
                        selectedUpiApp === 'gpay'
                          ? 'border-2 border-[#111111] shadow-sm'
                          : 'border border-[#e5e5e5] hover:border-[#8d8d8d]'
                      }`}
                    >
                      <img
                        src="/images/payments/googlePay.svg"
                        alt="Google Pay"
                        className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                      />
                    </div>
                    <p className="text-[12px] font-medium text-[#111111] text-center mt-1.5 leading-tight">
                      Google Pay
                    </p>
                  </div>

                  {/* PhonePe */}
                  <div
                    onClick={() => setSelectedUpiApp('phonepe')}
                    className="flex flex-col items-center cursor-pointer select-none group"
                  >
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[14px] bg-white flex items-center justify-center p-2.5 transition-all ${
                        selectedUpiApp === 'phonepe'
                          ? 'border-2 border-[#111111] shadow-sm'
                          : 'border border-[#e5e5e5] hover:border-[#8d8d8d]'
                      }`}
                    >
                      <img
                        src="/images/payments/phonePe.svg"
                        alt="PhonePe"
                        className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                      />
                    </div>
                    <p className="text-[12px] font-medium text-[#111111] text-center mt-1.5 leading-tight">
                      PhonePe
                    </p>
                  </div>

                  {/* Paytm */}
                  <div
                    onClick={() => setSelectedUpiApp('paytm')}
                    className="flex flex-col items-center cursor-pointer select-none group"
                  >
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[14px] bg-white flex items-center justify-center p-2.5 transition-all ${
                        selectedUpiApp === 'paytm'
                          ? 'border-2 border-[#111111] shadow-sm'
                          : 'border border-[#e5e5e5] hover:border-[#8d8d8d]'
                      }`}
                    >
                      <img
                        src="/images/payments/paytm.svg"
                        alt="Paytm"
                        className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                      />
                    </div>
                    <p className="text-[12px] font-medium text-[#111111] text-center mt-1.5 leading-tight">
                      Paytm
                    </p>
                  </div>

                  {/* Other UPI */}
                  <div
                    onClick={() => setSelectedUpiApp('other')}
                    className="flex flex-col items-center cursor-pointer select-none group"
                  >
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[14px] bg-white flex items-center justify-center p-2.5 transition-all ${
                        selectedUpiApp === 'other'
                          ? 'border-2 border-[#111111] shadow-sm'
                          : 'border border-[#e5e5e5] hover:border-[#8d8d8d]'
                      }`}
                    >
                      <img
                        src="/images/payments/otherUpi.svg"
                        alt="Other UPI"
                        className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                      />
                    </div>
                    <p className="text-[12px] font-medium text-[#111111] text-center mt-1.5 leading-tight">
                      Other UPI
                    </p>
                  </div>
                </div>

                {/* Optional input when Other UPI is selected */}
                {renderAccordionBody(
                  selectedUpiApp === 'other',
                  <div className="mt-4">
                    <input
                      type="text"
                      placeholder="Enter UPI ID (e.g. mobile@okhdfcbank)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full h-[48px] px-3.5 rounded-[10px] border border-[#8d8d8d] focus:border-[#111111] text-[14px] outline-none"
                    />
                  </div>
                )}

                {/* Pay Button */}
                <button
                  type="button"
                  disabled={isPlacingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 mt-5 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[16px] font-medium transition-all shadow-sm cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 font-['Helvetica_Now_Text_Medium',sans-serif]"
                  style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                >
                  {isPlacingOrder ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    `Pay ₹${grandTotal.toLocaleString('en-IN')}`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Option 2: Cash on Delivery (Currently Not Available — Vote to Request) */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-all">
            <div
              onClick={() => {
                setSelectedPaymentAccordion(selectedPaymentAccordion === 'cod_unavailable' ? '' : 'cod_unavailable');
              }}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-neutral-100">
                  <svg className="w-5 h-5 text-[#707072]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p
                      className="text-[16px] font-bold text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                      style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                    >
                      Cash on Delivery
                    </p>
                  
                  </div>
                  <p className="text-[13px] text-[#707072] mt-0.5">
                    Your Support can make Cash on Delivery available Soon!
                  </p>
                </div>
              </div>
              {renderPaymentCaret(selectedPaymentAccordion === 'cod_unavailable')}
            </div>

            {renderAccordionBody(
              selectedPaymentAccordion === 'cod_unavailable',
              <div className="mt-4 pt-3.5 space-y-3 border-t border-[#f0f0f0]">
                <p className="text-[13px] text-[#707072] leading-relaxed">
                  Want Cash on Delivery enabled? Cast your vote below and pay online to complete your order today.
                </p>
                <button
                  type="button"
                  disabled={hasVotedCod}
                  onClick={handleVoteCod}
                  className={`w-full py-4 rounded-full text-[15px] font-medium transition-all flex items-center justify-center gap-2 font-['Helvetica_Now_Text_Medium',sans-serif] ${
                    hasVotedCod
                      ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] cursor-default'
                      : 'bg-[#111111] hover:bg-black active:scale-[0.99] text-white shadow-sm cursor-pointer'
                  }`}
                  style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                >
                  {hasVotedCod ? (
                    <span>Voted to Make COD Available ✓</span>
                  ) : (
                    <span>Vote to Make COD Available</span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Option 3: Credit/ Debit Card */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-all">
            <div
              onClick={() => {
                setPaymentMethod('card');
                setSelectedPaymentAccordion(selectedPaymentAccordion === 'card' ? '' : 'card');
              }}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                  <img
                    src="/images/payments/card.svg"
                    alt="Credit/ Debit Card"
                    className="w-6 h-6 object-contain"
                  />
                </span>
                <div>
                  <p
                    className="text-[16px] font-bold text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    Credit/ Debit Card
                  </p>
                  <p className="text-[13px] text-[#707072] mt-0.5">
                    Visa, Mastercard, Rupay & more
                  </p>
                </div>
              </div>
              {renderPaymentCaret(selectedPaymentAccordion === 'card')}
            </div>

            {renderAccordionBody(
              selectedPaymentAccordion === 'card',
              <div className="mt-4 pt-3.5 border-t border-[#f0f0f0] space-y-3">
                <input
                  type="text"
                  maxLength={19}
                  placeholder="Card Number"
                  value={cardDetails.number}
                  onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                  className="w-full h-[48px] px-3.5 rounded-[10px] border border-[#8d8d8d] focus:border-[#111111] text-[14px] outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="MM / YY"
                    value={cardDetails.expiry}
                    onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                    className="w-full h-[48px] px-3.5 rounded-[10px] border border-[#8d8d8d] focus:border-[#111111] text-[14px] outline-none"
                  />
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="CVV"
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                    className="w-full h-[48px] px-3.5 rounded-[10px] border border-[#8d8d8d] focus:border-[#111111] text-[14px] outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Name on Card"
                  value={cardDetails.name}
                  onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                  className="w-full h-[48px] px-3.5 rounded-[10px] border border-[#8d8d8d] focus:border-[#111111] text-[14px] outline-none"
                />

                <button
                  type="button"
                  disabled={isPlacingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 mt-4 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[16px] font-medium transition-all shadow-sm cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 font-['Helvetica_Now_Text_Medium',sans-serif]"
                  style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                >
                  {isPlacingOrder ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    `Pay ₹${grandTotal.toLocaleString('en-IN')}`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Option 3: Net Banking */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-all">
            <div
              onClick={() => {
                setPaymentMethod('netbanking');
                setSelectedPaymentAccordion(selectedPaymentAccordion === 'netbanking' ? '' : 'netbanking');
              }}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                  <img
                    src="/images/payments/netbanking.svg"
                    alt="Net Banking"
                    className="w-6 h-6 object-contain"
                  />
                </span>
                <div>
                  <p
                    className="text-[16px] font-bold text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    Net Banking
                  </p>
                  <p className="text-[13px] text-[#707072] mt-0.5">
                    Pay through your favourite bank
                  </p>
                </div>
              </div>
              {renderPaymentCaret(selectedPaymentAccordion === 'netbanking')}
            </div>

            {renderAccordionBody(
              selectedPaymentAccordion === 'netbanking',
              <div className="mt-4 pt-3.5 border-t border-[#f0f0f0] space-y-3">
                <div className="space-y-1.5 pt-1">
                  {popularBanks.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBank(b.id)}
                      className={`flex items-center justify-between p-3 rounded-[10px] cursor-pointer transition-colors ${
                        selectedBank === b.id
                          ? 'bg-[#f7f7f7] border border-[#111111]'
                          : 'hover:bg-[#fafafa] border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={b.icon}
                          alt={b.name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="text-[14px] font-medium text-[#111111]">
                          {b.name}
                        </span>
                      </div>
                      <img
                        src={
                          selectedBank === b.id
                            ? '/images/payments/radio-selected.svg'
                            : '/images/payments/radio-unselected.svg'
                        }
                        alt=""
                        className="w-5 h-5 shrink-0"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isPlacingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 mt-4 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[16px] font-medium transition-all shadow-sm cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 font-['Helvetica_Now_Text_Medium',sans-serif]"
                  style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                >
                  {isPlacingOrder ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    `Pay ₹${grandTotal.toLocaleString('en-IN')}`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Option 4: EMI */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-all">
            <div
              onClick={() => {
                setPaymentMethod('emi');
                setSelectedPaymentAccordion(selectedPaymentAccordion === 'emi' ? '' : 'emi');
              }}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                  <img
                    src="/images/payments/emi.svg"
                    alt="EMI"
                    className="w-6 h-6 object-contain"
                  />
                </span>
                <div>
                  <p
                    className="text-[16px] font-bold text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    EMI
                  </p>
                  <p className="text-[13px] text-[#707072] mt-0.5">
                    Easy Installment Options
                  </p>
                </div>
              </div>
              {renderPaymentCaret(selectedPaymentAccordion === 'emi')}
            </div>

            {renderAccordionBody(
              selectedPaymentAccordion === 'emi',
              <div className="mt-4 pt-3.5 border-t border-[#f0f0f0] space-y-4">
                <div className="p-3 bg-[#e8f5e9] rounded-[10px] text-[13px] text-[#008a00] font-medium flex items-center gap-2">
                  <span>10% Instant Discount up to ₹1,500 on HDFC CC EMI</span>
                </div>
                <button
                  type="button"
                  disabled={isPlacingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[16px] font-medium transition-all shadow-sm cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 font-['Helvetica_Now_Text_Medium',sans-serif]"
                  style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                >
                  {isPlacingOrder ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    `Pay ₹${grandTotal.toLocaleString('en-IN')}`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Price Details Accordion */}
          <div className="border border-[#e5e5e5] rounded-[16px] p-4 sm:p-5 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-all">
            <div
              onClick={() => setIsPaymentPriceDetailsOpen(!isPaymentPriceDetailsOpen)}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <p
                className="text-[15px] sm:text-[16px] font-bold text-[#111111] font-['Helvetica_Now_Text_Medium',sans-serif]"
                style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
              >
                Price Details
              </p>
              {renderPaymentCaret(isPaymentPriceDetailsOpen)}
            </div>

            {renderAccordionBody(
              isPaymentPriceDetailsOpen,
              <div className="mt-4 pt-3.5 border-t border-[#f0f0f0] space-y-3.5">
                <div className="flex items-center justify-between text-[14px] text-[#707072]">
                  <span>Bag Total</span>
                  <span className="text-[#111111] font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-[14px] text-[#707072]">
                  <span>Shipping Charges</span>
                  <span className="text-[#111111] font-medium">₹{shippingCharge}</span>
                </div>
                <div className="pt-3 border-t border-[#f0f0f0] flex items-center justify-between">
                  <span
                    className="text-[15px] sm:text-[16px] font-bold text-[#111111] font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    {paymentMethod === 'partial_cod' ? 'Total Paid (Online)' : 'You Pay'}
                  </span>
                  <span
                    className="text-[15px] sm:text-[16px] font-bold text-[#111111] font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    ₹{(paymentMethod === 'partial_cod' ? 200 : grandTotal).toLocaleString('en-IN')}
                  </span>
                </div>
                {paymentMethod === 'partial_cod' && (
                  <div className="flex items-center justify-between text-[13px] text-amber-900 font-bold pt-1">
                    <span>Remaining (COD)</span>
                    <span>₹{Math.max(0, grandTotal - 200).toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="w-full border-t border-[#e5e5e5] mt-10 pt-6 pb-14 text-center">
          <p className="text-[13px] text-[#707072] font-normal tracking-wide">
            Powered by Flowify Agency
          </p>
        </div>
      </div>
    );
  }

  // STEP 1: ACTIVE BAG SCREEN (EXACT SONU DESIGN - NO CARRY BAG UPSELL - NO LOGIN STEP)
  return (
    <>
      <div className={`w-full max-w-[540px] mx-auto px-5 sm:px-6 pt-6 sm:pt-10 pb-32 font-['Helvetica_Now_Text',sans-serif] select-none text-[#111111] bg-white min-h-screen transition-opacity duration-300 ease-out ${
        isStepTransitioning ? 'opacity-0' : 'opacity-100'
      }`}>
      {/* Centered Bag Header */}
      <div className="text-center">
        <h1
          className="text-[26px] sm:text-[28px] font-bold text-[#111111] tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
          style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
        >
          Bag
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[#707072] mt-1 font-normal font-['Helvetica_Now_Text',sans-serif]">
          {totalQuantity} {totalQuantity === 1 ? 'Item' : 'Items'} | ₹ {subtotal.toLocaleString('en-IN')}
        </p>
      </div>

      {/* Top Divider Line */}
      <div className=" mt-6 border-t border-[#e5e5e5] mb-7" />

      {/* Bag Items List */}
      <div className="flex flex-col overflow-x-clip">
        {cartItems.map((item, idx) => {
          const itemKey = `${item.id || item.productId}-${item.size}-${idx}`;
          const removeMatchKey = `${item.id || item.productId}::${item.size}`;
          const isRemoving = removingItemKey === removeMatchKey;
          const isFavourited = wishlist[itemKey];
          const prodId = item.productId || item.itemId || item.id || item._id;
          const prodUrl = prodId ? `/product/${prodId}` : null;
          const matchedCartProd = getProductForCartItem(item);
          const isPreOrderActive = isCartItemPreOrder(item);
          const isSoldOutPreOrder = Boolean(isPreOrderActive || matchedCartProd?.inStock === false);
          const itemThumbContent = (
            <>
              <img
                src={item.image}
                alt={item.name}
                className={`w-full h-full object-contain mix-blend-multiply ${
                  prodUrl ? 'group-hover:scale-105 transition-transform duration-300' : ''
                } ${isSoldOutPreOrder ? 'opacity-70 grayscale-[30%]' : ''}`}
              />
              {isSoldOutPreOrder && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px] select-none px-2 pointer-events-none">
                  <span className="font-lovelo-black text-white text-[13px] sm:text-[15px] font-extrabold tracking-[0.14em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] text-center leading-tight">
                    Sold OUT
                  </span>
                </div>
              )}
            </>
          );

          return (
            <div
              key={itemKey}
              className={`grid transition-[grid-template-rows,opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isRemoving
                  ? 'grid-rows-[0fr] opacity-0 -translate-x-[120%] pointer-events-none'
                  : 'grid-rows-[1fr] opacity-100 translate-x-0'
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className={idx < cartItems.length - 1 ? 'pb-8' : ''}>
                  {/* Product Info Row */}
                  <div className="flex gap-4 sm:gap-5 items-start">
                    {/* Square Product Image */}
                    {prodUrl ? (
                      <Link
                        href={prodUrl}
                        className="relative w-[124px] h-[124px] sm:w-[136px] sm:h-[136px] shrink-0 flex items-center justify-center rounded-[2px] overflow-hidden group hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        {itemThumbContent}
                      </Link>
                    ) : (
                      <div className="relative w-[124px] h-[124px] sm:w-[136px] sm:h-[136px] shrink-0 flex items-center justify-center rounded-[2px] overflow-hidden">
                        {itemThumbContent}
                      </div>
                    )}

                    {/* Details Column */}
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-[17px] sm:text-[18px] font-bold text-[#111111] leading-none">
                        ₹ {(item.priceNumber || item.price || 0).toLocaleString('en-IN')}
                      </p>

                      {prodUrl ? (
                        <Link href={prodUrl} className="group inline-block mt-1.5">
                          <h2
                            className="text-[16px] sm:text-[17px] font-medium text-[#111111] leading-snug group-hover:underline cursor-pointer font-['Helvetica_Now_Text_Medium',sans-serif]"
                            style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                          >
                            {item.name}
                          </h2>
                        </Link>
                      ) : (
                        <h2
                          className="text-[16px] sm:text-[17px] font-medium text-[#111111] mt-1.5 leading-snug font-['Helvetica_Now_Text_Medium',sans-serif]"
                          style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                        >
                          {item.name}
                        </h2>
                      )}

                      <p className="text-[14px] text-[#707072] mt-1 leading-normal">
                        {item.category || 'Apparel'}{itemHasMultipleSizes(item) ? ` (${item.size})` : ''}
                      </p>

                  <p className="text-[14px] text-[#707072] mt-0.5 leading-normal">14 Day Return</p>

                  {/* Underlined Size selector - only shown for products with multiple sizes (hidden for caps & single-size items) */}
                  {itemHasMultipleSizes(item) && (
                    <div className="mt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenChangeSize(item)}
                        className="text-[14px] font-medium text-[#111111] underline underline-offset-4 decoration-1 hover:text-[#707072] cursor-pointer transition-colors"
                      >
                        Size {getDisplaySize(item.size, item.sizeDisplayType || getProductForCartItem(item)?.sizeDisplayType)}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Quantity Pill + Wishlist Action Row */}
              <div className="mt-3.5 flex items-center gap-2.5">
                <div className="inline-flex items-center border border-[#e5e5e5] rounded-full h-10 px-3.5 bg-white">
                  {(item.quantity || 1) > 1 ? (
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id || item.productId, item.size, -1)}
                      className="p-1 w-[24px] h-[24px] text-[#111111] hover:text-[#707072] text-[18px] font-normal transition-colors cursor-pointer leading-none flex items-center justify-center"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenRemoveModal(item)}
                      className="p-1 text-[#111111] hover:text-[#707072] transition-colors cursor-pointer flex items-center justify-center"
                      aria-label="Remove item"
                    >
                      <svg
                        aria-hidden="true"
                        focusable="false"
                        viewBox="0 0 24 24"
                        role="img"
                        width="24px"
                        height="24px"
                        fill="none"
                      >
                        <path
                          stroke="currentColor"
                          strokeMiterlimit="10"
                          strokeWidth="1.5"
                          d="M13.75 10v7m-3.5-7v7m-3.5-8.5V17c0 1.24 1.01 2.25 2.25 2.25h6c1.24 0 2.25-1.01 2.25-2.25V7.75h2.25m-10-3h3.75c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5H4.5"
                        />
                      </svg>
                    </button>
                  )}

                  <span className="px-3.5 text-[15px] font-medium text-[#111111] min-w-[28px] text-center">
                    {item.quantity || 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id || item.productId, item.size, 1)}
                    className="p-1 text-[#111111] hover:text-[#707072] text-[18px] font-normal transition-colors cursor-pointer leading-none flex items-center justify-center"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(itemKey)}
                  className={`w-10 h-10 rounded-full border border-[#e5e5e5] flex items-center justify-center transition-colors cursor-pointer hover:bg-neutral-50 ${
                    isFavourited ? 'bg-neutral-50 text-red-500' : 'text-[#111111]'
                  }`}
                  aria-label={isFavourited ? 'Remove from favourites' : 'Save to favourites'}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="w-[18px] h-[18px]"
                    fill={isFavourited ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
              </div>

              {/* Urgency Badge */}
              <div className="mt-3 flex items-center gap-1.5 text-[#b07800] text-[14px]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{isPreOrderActive ? 'Pre-Order' : isSoldOutPreOrder ? 'Soon On' : 'Only 1 left.'}</span>
              </div>

              {/* Divider between items */}
              <div className="border-t border-[#e5e5e5] mt-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Section */}
      <section className="pt-8 pb-32" aria-label="Order Summary">
        <h2 className="text-[22px] sm:text-[24px] font-bold text-[#111111] mb-5 tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]" style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}>
          Summary
        </h2>

        <div className="space-y-3.5 text-[15px] sm:text-[16px] text-[#111111]">
          <div className="flex items-center justify-between">
            <span>Bag Total</span>
            <span>₹ {subtotal.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex items-center justify-between">
            <span>Sub Total</span>
            <span>₹ {subtotal.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex items-center justify-between">
            <span>Shipping Charges</span>
            <span className="text-[#111111] font-medium">₹ {shippingCharge}</span>
          </div>
        </div>

        <div className="border-t border-[#e5e5e5] my-4" />

        <div className="flex items-center justify-between text-[18px] sm:text-[19px] font-bold text-[#111111]">
          <span>You Pay</span>
          <span>₹ {grandTotal.toLocaleString('en-IN')}</span>
        </div>

        <div className="border-t border-[#e5e5e5] mt-4 mb-4" />
      </section>
      </div>

      {/* Fixed Bottom Bar: Proceed to Pay */}
      <div className={`fixed bottom-0 left-0 right-0 z-[100] bg-white/95 backdrop-blur-md border-t border-[#e5e5e5] h-[84px] sm:h-[88px] flex items-center px-5 sm:px-6 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] transition-opacity duration-300 ease-out ${
        isStepTransitioning ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}>
        <div className="max-w-[540px] mx-auto w-full">
          <button
            type="button"
            onClick={handleProceedToBuy}
            className="w-full py-4 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[16px] font-medium transition-all shadow-sm cursor-pointer font-['Helvetica_Now_Text_Medium',sans-serif]"
            style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
          >
            Proceed to Pay
          </button>
        </div>
      </div>

      {/* Address Sheet Modal */}
      {renderAddressSheet()}

      {/* Select Size Drawer Modal (Matching product detail page design) */}
      {renderChangeSizeDrawer()}

      {/* Remove Item Confirmation Drawer Modal */}
      {renderRemoveConfirmDrawer()}

      {/* Size Guide Modal (Matching product detail page design) */}
      {renderSizeGuideModal()}
    </>
  );

  // Reusable Address Sheet Modal with smooth slide-up animation from below
  function renderAddressSheet() {
    if (!isAddressSheetMounted) return null;

    return (
      <div className="fixed inset-0 z-[200] overflow-hidden select-none font-['Helvetica_Now_Text',sans-serif]">
        {/* Dark Backdrop with smooth fade in/out */}
        <div
          className={`fixed inset-0 bg-black/60 transition-opacity duration-300 ease-out cursor-pointer ${
            isAddressSheetVisible ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeAddressSheet}
        />

        {/* Modal / Bottom Sheet with smooth slide up & slide down animation */}
        <div
          className={`fixed inset-x-0 bottom-0 sm:inset-auto sm:top-1/2 sm:left-1/2 w-full sm:max-w-[500px] max-h-[92vh] sm:max-h-[88vh] bg-white rounded-t-[26px] sm:rounded-[24px] shadow-2xl z-[210] p-6 overflow-y-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isAddressSheetVisible
              ? 'translate-y-0 opacity-100 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:scale-100'
              : 'translate-y-full opacity-0 sm:-translate-x-1/2 sm:translate-y-[100vh] sm:scale-95'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0]">
            <h2
              className="text-[19px] sm:text-[20px] font-bold text-[#111111] tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Delivery Address
            </h2>
            <button
              type="button"
              onClick={closeAddressSheet}
              className="w-8 h-8 rounded-full bg-[#f5f5f5] hover:bg-[#e8e8e8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Location Status Card */}
          <div className="bg-[#f5f5f5] rounded-[12px] p-4 my-4 transition-all">
            {isPincodeLoading ? (
              <div className="animate-pulse space-y-2 py-0.5">
                <div className="h-5 bg-[#e2e2e5] rounded w-36" />
                <div className="h-3.5 bg-[#e2e2e5] rounded w-48" />
              </div>
            ) : detectedCity ? (
              <div>
                <h3 className="text-[16px] font-bold text-[#111111] leading-tight">
                  {detectedCity}{detectedState ? `, ${detectedState}` : ''}
                </h3>
                <p className="text-[13px] text-[#707072] mt-0.5">
                  Location auto-detected
                </p>
              </div>
            ) : pincodeServiceable === false ? (
              <div>
                <h3 className="text-[16px] font-bold text-[#e53935] leading-tight">
                  Delivery Not Available
                </h3>
                <p className="text-[13px] text-[#707072] mt-0.5">
                  PIN code {addrPincode} is not serviceable
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-[16px] font-bold text-[#707072] leading-tight">
                  Enter PIN code
                </h3>
                <p className="text-[13px] text-[#8d8d8d] mt-0.5">
                  Location will be auto-detected
                </p>
              </div>
            )}
          </div>

          <form onSubmit={handleSaveDeliveryAddress} className="space-y-4">
            {/* Pincode */}
            <div>
              <div
                className={`relative w-full h-[54px] px-4 rounded-[10px] border transition-colors cursor-text bg-white flex items-center ${
                  addrErrors.pincode
                    ? 'border-[#e53935]'
                    : addrFocusedField === 'pincode'
                    ? 'border-[#111111]'
                    : 'border-[#8d8d8d]'
                }`}
              >
                <span
                  className={`absolute transition-all duration-200 ease-out pointer-events-none select-none ${
                    addrFocusedField === 'pincode' || addrPincode.length > 0
                      ? '-top-2.5 left-3 px-1.5 bg-white text-[12px] font-normal leading-none z-10 ' + (addrErrors.pincode ? 'text-[#e53935]' : 'text-[#111111]')
                      : 'top-1/2 -translate-y-1/2 left-4 text-[15px] sm:text-[16px] text-[#707072]'
                  }`}
                >
                  Pincode
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={addrPincode}
                  onChange={handlePincodeChange}
                  onFocus={() => {
                    setAddrFocusedField('pincode');
                    setIsPincodeFocused(true);
                  }}
                  onBlur={() => {
                    setAddrFocusedField(null);
                    setIsPincodeFocused(false);
                    if (!addrPincode || addrPincode.length !== 6) {
                      setAddrErrors((prev) => ({ ...prev, pincode: true }));
                    }
                  }}
                  className="w-full bg-transparent text-[16px] text-[#111111] font-normal outline-none p-0 tracking-wide"
                />
              </div>

              {hasPreOrder ? (
                <div className="flex items-center gap-2 mt-2 px-1 text-[13px] text-[#111111]">
                  <span>
                    Expected delivery within{' '}
                    <strong className="font-semibold text-[#111111]">{PRE_ORDER_DELIVERY_LABEL}</strong>
                  </span>
                </div>
              ) : deliveryEtd ? (
                <div className="flex items-center gap-2 mt-2 px-1 text-[13px] text-[#111111]">
                  <span>
                    Expected delivery by <strong className="font-semibold text-[#111111]">{deliveryEtd}</strong>
                  </span>
                </div>
              ) : null}
            </div>

            {/* House / Flat / Office No */}
            <div>
              <div
                className={`relative w-full h-[54px] px-4 rounded-[10px] border transition-colors cursor-text bg-white flex items-center ${
                  addrErrors.houseNo
                    ? 'border-[#e53935]'
                    : addrFocusedField === 'houseNo'
                    ? 'border-[#111111]'
                    : 'border-[#8d8d8d]'
                }`}
              >
                <span
                  className={`absolute transition-all duration-200 ease-out pointer-events-none select-none ${
                    addrFocusedField === 'houseNo' || addrHouseNo.length > 0
                      ? '-top-2.5 left-3 px-1.5 bg-white text-[12px] font-normal leading-none z-10 ' + (addrErrors.houseNo ? 'text-[#e53935]' : 'text-[#111111]')
                      : 'top-1/2 -translate-y-1/2 left-4 text-[15px] sm:text-[16px] text-[#707072]'
                  }`}
                >
                  House/ Flat/ Office No.
                </span>
                <input
                  type="text"
                  value={addrHouseNo}
                  onChange={(e) => {
                    setAddrHouseNo(e.target.value);
                    if (e.target.value.trim()) setAddrErrors((prev) => ({ ...prev, houseNo: false }));
                  }}
                  onFocus={() => setAddrFocusedField('houseNo')}
                  onBlur={() => setAddrFocusedField(null)}
                  className="w-full bg-transparent text-[16px] text-[#111111] font-normal outline-none p-0"
                />
              </div>
              {addrErrors.houseNo && (
                <p className="text-[13px] text-[#e53935] mt-1.5 px-1">
                  House/ Flat/ Office No. is required
                </p>
              )}
            </div>

            {/* Road Name / Area / Colony */}
            <div>
              <div
                className={`relative w-full rounded-[10px] border transition-colors cursor-text bg-white p-3.5 ${
                  addrErrors.roadArea
                    ? 'border-[#e53935]'
                    : addrFocusedField === 'roadArea'
                    ? 'border-[#111111]'
                    : 'border-[#8d8d8d]'
                }`}
              >
                <textarea
                  rows={2}
                  value={addrRoadArea}
                  onChange={(e) => {
                    setAddrRoadArea(e.target.value);
                    if (e.target.value.trim()) setAddrErrors((prev) => ({ ...prev, roadArea: false }));
                  }}
                  onFocus={() => setAddrFocusedField('roadArea')}
                  onBlur={() => setAddrFocusedField(null)}
                  placeholder="Road Name/ Area /Colony"
                  className="w-full bg-transparent text-[15px] sm:text-[16px] text-[#111111] placeholder-[#707072] font-normal outline-none resize-none leading-relaxed"
                />
              </div>
              {addrErrors.roadArea && (
                <p className="text-[13px] text-[#e53935] mt-1.5 px-1">
                  Road Name/ Area /Colony is required
                </p>
              )}
            </div>

            {/* Name */}
            <div
              className={`relative w-full h-[54px] px-4 rounded-[10px] border transition-colors cursor-text bg-white flex items-center ${
                addrFocusedField === 'name' ? 'border-[#111111]' : 'border-[#8d8d8d]'
              }`}
            >
              <span className="absolute -top-2.5 left-3 px-1.5 bg-white text-[12px] text-[#111111] font-normal leading-none z-10 select-none">
                Name
              </span>
              <input
                type="text"
                value={addrName}
                onChange={(e) => setAddrName(e.target.value)}
                onFocus={() => setAddrFocusedField('name')}
                onBlur={() => setAddrFocusedField(null)}
                placeholder="Full Name"
                className="w-full bg-transparent text-[16px] text-[#111111] font-normal outline-none p-0"
              />
            </div>

            {/* Mobile Number */}
            <div
              className={`relative w-full h-[54px] px-4 rounded-[10px] border transition-colors cursor-text bg-white flex items-center ${
                addrFocusedField === 'mobile' ? 'border-[#111111]' : 'border-[#8d8d8d]'
              }`}
            >
              <span className="absolute -top-2.5 left-3 px-1.5 bg-white text-[12px] text-[#111111] font-normal leading-none z-10 select-none">
                Mobile Number
              </span>
              <input
                type="tel"
                value={addrMobile}
                onChange={(e) => setAddrMobile(e.target.value)}
                onFocus={() => setAddrFocusedField('mobile')}
                onBlur={() => setAddrFocusedField(null)}
                placeholder="10-digit mobile number"
                className="w-full bg-transparent text-[16px] text-[#111111] font-normal outline-none p-0"
              />
            </div>

            {/* Email Address */}
            <div
              className={`relative w-full h-[54px] px-4 rounded-[10px] border transition-colors cursor-text bg-white flex items-center ${
                addrFocusedField === 'email' ? 'border-[#111111]' : 'border-[#8d8d8d]'
              }`}
            >
              <span className="absolute -top-2.5 left-3 px-1.5 bg-white text-[12px] text-[#111111] font-normal leading-none z-10 select-none">
                Email Address
              </span>
              <input
                type="email"
                value={addrEmail}
                onChange={(e) => setAddrEmail(e.target.value)}
                onFocus={() => setAddrFocusedField('email')}
                onBlur={() => setAddrFocusedField(null)}
                placeholder="your.email@gmail.com"
                className="w-full bg-transparent text-[16px] text-[#111111] font-normal outline-none p-0"
              />
            </div>

            {/* Save Address Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-4 rounded-full text-[16px] font-medium bg-[#111111] hover:bg-black text-white cursor-pointer active:scale-[0.99] transition-all shadow-sm font-['Helvetica_Now_Text_Medium',sans-serif]"
                style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
              >
                Save Address & Proceed
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Shared animated bottom-sheet / centered drawer shell matching product detail page design
  function renderDrawerShell({ isMounted, isVisible, isBackdropVisible, title, item, onClose, children }) {
    if (!isMounted) return null;

    return (
      <div className="fixed inset-0 z-[200] overflow-hidden select-none font-['Helvetica_Now_Text',sans-serif]">
        {/* Blacked-out backdrop overlay */}
        <div
          className={`fixed inset-0 bg-black/60 transition-opacity duration-300 ease-out cursor-pointer ${
            isBackdropVisible ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={onClose}
        />

        {/* Drawer Sheet */}
        <div
          className={`fixed inset-x-0 bottom-0 sm:inset-auto sm:top-1/2 sm:left-1/2 w-full sm:max-w-[540px] bg-white rounded-t-[28px] sm:rounded-[24px] shadow-2xl z-[210] p-6 sm:p-7 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible
              ? 'translate-y-0 opacity-100 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:scale-100 sm:opacity-100'
              : 'translate-y-full opacity-0 sm:-translate-x-1/2 sm:translate-y-[100vh] sm:scale-95 sm:opacity-0'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <div className="flex items-center justify-between">
              <h2
                className="text-[22px] sm:text-[24px] font-medium text-[#111111] tracking-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full hover:bg-[#e8e8e8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Product Summary */}
            {item && (
              <div className="mt-4 flex items-center gap-3.5 pb-4 border-b border-neutral-100">
                <div className="w-[64px] h-[64px] rounded-lg bg-[#f5f5f5] flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
                <div>
                  <h3
                    className="text-[16px] font-medium text-[#111111] leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                    style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
                  >
                    {item.name}
                  </h3>
                  <p className="text-[14px] text-[#707072] mt-0.5">
                    ₹ {(item.priceNumber || item.price || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            )}

            {children}
          </div>
        </div>
      </div>
    );
  }

  // Remove Item Confirmation Drawer Modal
  function renderRemoveConfirmDrawer() {
    return renderDrawerShell({
      isMounted: isRemoveModalMounted,
      isVisible: isRemoveModalVisible,
      isBackdropVisible: isRemoveBackdropVisible,
      title: 'Remove Item',
      item: removeModalItem,
      onClose: handleCloseRemoveModal,
      children: (
        <div className="mt-5">
          <p className="text-[15px] text-[#707072] leading-relaxed">
            Are you sure you want to remove{' '}
            <span className="font-medium text-[#111111]">{removeModalItem?.name}</span> from your cart?
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleConfirmRemove}
              className="w-full py-3.5 rounded-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[15px] font-medium transition-all shadow-sm cursor-pointer font-['Helvetica_Now_Text_Medium',sans-serif]"
              style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
            >
              Remove
            </button>
            <button
              type="button"
              onClick={handleCloseRemoveModal}
              className="w-full py-3.5 rounded-full border border-neutral-300 hover:border-[#111111] bg-white text-[#111111] text-[15px] font-medium transition-all active:scale-[0.99] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ),
    });
  }

  // Reusable Select Size Drawer (matching product detail page exact design)
  function renderChangeSizeDrawer() {
    if (!isSizeModalMounted) return null;
    const prod = sizeModalItem ? getProductForCartItem(sizeModalItem) : null;
    const availableSizes = sizeModalItem ? getAvailableSizesForItem(sizeModalItem) : [];

    return renderDrawerShell({
      isMounted: isSizeModalMounted,
      isVisible: isSizeModalVisible,
      isBackdropVisible: isSizeBackdropVisible,
      title: 'Select Size',
      item: sizeModalItem,
      onClose: handleCloseChangeSize,
      children: (
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] text-[#707072]">Choose your size</span>
            <button
              type="button"
              onClick={() => {
                handleCloseChangeSize();
                setTimeout(() => handleOpenSizeGuide(), 320);
              }}
              className="text-[13px] font-medium text-[#111111] underline hover:text-[#707072] cursor-pointer"
            >
              Size Guide
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {availableSizes.map((sz) => {
              const isCurrent = sizeModalItem?.size === sz;
              const hasStock = isCartItemPreOrder(sizeModalItem)
                ? true
                : prod
                  ? (prod.inStock !== false && (prod.sizeStock && typeof prod.sizeStock === 'object' && sz in prod.sizeStock ? Number(prod.sizeStock[sz] || 0) > 0 : true))
                  : true;

              return (
                <button
                  key={sz}
                  type="button"
                  disabled={!hasStock}
                  onClick={() => {
                    if (!hasStock) return;
                    handleSelectNewSize(sz);
                  }}
                  className={`py-3 rounded-[8px] text-[15px] font-medium transition-all ${
                    !hasStock
                      ? 'border border-neutral-200 text-neutral-300 line-through cursor-not-allowed bg-neutral-50 select-none'
                      : isCurrent
                      ? 'border-2 border-[#111111] bg-[#111111] text-white shadow-xs cursor-pointer'
                      : 'border border-neutral-300 hover:border-[#111111] hover:bg-neutral-50 bg-white text-[#111111] cursor-pointer active:scale-95'
                  }`}
                >
                  {getDisplaySize(sz, sizeModalItem?.sizeDisplayType || prod?.sizeDisplayType)}
                </button>
              );
            })}
          </div>
        </div>
      ),
    });
  }

  // Size Guide Modal matching product detail page
  function renderSizeGuideModal() {
    if (!isSizeGuideMounted) return null;

    return (
      <div className="fixed inset-0 z-[220] overflow-hidden select-none font-['Helvetica_Now_Text',sans-serif]">
        <div
          className={`fixed inset-0 bg-black/60 transition-opacity duration-300 ease-out cursor-pointer ${
            isSizeGuideVisible ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={handleCloseSizeGuide}
        />

        <div
          className={`fixed inset-x-0 bottom-0 sm:inset-auto sm:top-1/2 sm:left-1/2 w-full sm:max-w-[560px] max-h-[90vh] sm:max-h-[85vh] bg-white rounded-t-[22px] sm:rounded-[20px] shadow-2xl z-[230] px-5 pt-5 pb-6 sm:px-6 sm:pt-6 sm:pb-7 overflow-y-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isSizeGuideVisible
              ? 'translate-y-0 opacity-100 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:scale-100'
              : 'translate-y-full opacity-0 sm:-translate-x-1/2 sm:-translate-y-[45%] sm:scale-95'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between">
            <div>
              <h2
                className="text-[20px] sm:text-[22px] font-medium text-[#111111] tracking-tight leading-tight font-['Helvetica_Now_Text_Medium',sans-serif]"
                style={{ fontFamily: "'Helvetica Now Text Medium', sans-serif" }}
              >
                Size Guide
              </h2>
              <p className="text-[13px] text-[#707072] mt-0.5">
                {sizeModalItem?.name || 'Apparel'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCloseSizeGuide}
              className="w-8 h-8 rounded-full bg-[#f5f5f5] hover:bg-[#e8e8e8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="text-[13px] sm:text-[13.5px] text-[#111111] font-normal mt-4 mb-2.5">
            Below are product&apos;s physical dimensions
          </p>

          {/* in / cm Pill Switcher */}
          <div className="mb-4">
            <div className="relative inline-flex items-center bg-[#f5f5f5] rounded-full p-0.5 h-[34px]">
              <div
                className={`absolute top-0.5 bottom-0.5 w-[42px] rounded-full bg-white border border-[#111111] shadow-xs transition-all duration-300 ease-in-out ${
                  sizeGuideUnit === 'in' ? 'left-0.5' : 'left-[44px]'
                }`}
              />
              <button
                type="button"
                onClick={() => setSizeGuideUnit('in')}
                className={`relative z-10 w-[42px] h-[28px] flex items-center justify-center text-[13px] font-medium transition-colors cursor-pointer ${
                  sizeGuideUnit === 'in' ? 'text-[#111111]' : 'text-[#707072]'
                }`}
              >
                in
              </button>
              <button
                type="button"
                onClick={() => setSizeGuideUnit('cm')}
                className={`relative z-10 w-[42px] h-[28px] flex items-center justify-center text-[13px] font-medium transition-colors cursor-pointer ${
                  sizeGuideUnit === 'cm' ? 'text-[#111111]' : 'text-[#707072]'
                }`}
              >
                cm
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="w-full overflow-x-auto border border-[#e5e5e5] rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e5e5e5]">
                  <th className="py-2.5 px-3 font-medium text-[#111111] bg-white border-r border-[#e5e5e5] align-top text-[12.5px] sm:text-[13px]">Size</th>
                  <th className="py-2.5 px-3 font-medium text-[#111111] bg-[#fafafa] border-r border-[#e5e5e5] align-top text-[12.5px] sm:text-[13px]">Waist / Length</th>
                  <th className="py-2.5 px-3 font-medium text-[#111111] bg-white border-r border-[#e5e5e5] align-top text-[12.5px] sm:text-[13px]">US Size</th>
                  <th className="py-2.5 px-3 font-medium text-[#111111] bg-[#fafafa] align-top text-[12.5px] sm:text-[13px]">EU Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5]">
                {SIZE_CHART.map((row) => (
                  <tr key={row.size}>
                    <td className="py-2.5 px-3 font-bold text-[#111111] bg-white border-r border-[#e5e5e5] text-[13px] sm:text-[13.5px]">{row.size}</td>
                    <td className="py-2.5 px-3 font-normal text-[#111111] bg-[#fafafa] border-r border-[#e5e5e5] text-[13px] sm:text-[13.5px]">
                      {sizeGuideUnit === 'in' ? `${row.inLength} in` : `${row.cmLength} cm`}
                    </td>
                    <td className="py-2.5 px-3 font-normal text-[#111111] bg-white border-r border-[#e5e5e5] text-[13px] sm:text-[13.5px]">{row.us}</td>
                    <td className="py-2.5 px-3 font-normal text-[#111111] bg-[#fafafa] text-[13px] sm:text-[13.5px]">{row.eu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }
}
