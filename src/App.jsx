import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, BadgeCheck, Bell, CalendarDays, CarFront, Check, CheckCircle2,
  ChevronDown, CircleHelp, Clock3, Euro, Eye, EyeOff, Fuel, Gauge, Globe, Headphones, Heart,
  LockKeyhole, Mail, MapPin, Menu, Phone, Search, ShieldCheck, SlidersHorizontal, Truck,
  Trophy, UserRound, UserRoundPlus, X,
} from 'lucide-react'
import { api } from './api'
import './App.css'

const orderStatuses = [
  'DEMANDE_INITIALE', 'EN_ATTENTE_VALIDATION', 'DISPONIBILITE_CONFIRMEE',
  'EN_ATTENTE_PAIEMENT', 'PAIEMENT_A_VERIFIER', 'PAIEMENT_CONFIRME',
  'VEHICULE_ACHETE', 'EN_PREPARATION', 'EXPEDIE', 'EN_TRANSIT',
  'ARRIVE_DESTINATION', 'EN_DEDOUANEMENT', 'LIVRE', 'ANNULE',
]

const statusNames = {
  DEMANDE_INITIALE: 'Demande initiale',
  EN_ATTENTE_VALIDATION: 'En attente de validation',
  DISPONIBILITE_CONFIRMEE: 'Disponibilité confirmée',
  EN_ATTENTE_PAIEMENT: 'En attente de paiement',
  PAIEMENT_A_VERIFIER: 'Paiement à vérifier',
  PAIEMENT_CONFIRME: 'Paiement confirmé',
  VEHICULE_ACHETE: 'Véhicule acheté',
  EN_PREPARATION: 'En préparation',
  EXPEDIE: 'Expédié',
  EN_TRANSIT: 'En transit',
  ARRIVE_DESTINATION: 'Arrivé à destination',
  EN_DEDOUANEMENT: 'En dédouanement',
  LIVRE: 'Livré',
  ANNULE: 'Annulé',
}

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const cfa = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const currentYear = new Date().getFullYear()
const siteTitle = 'ReseAcess Mobile — Importation automobile Europe–Afrique'

function getAuthPageFromLocation() {
  const page = new URLSearchParams(window.location.search).get('page')
  return page === 'connexion' || page === 'inscription' ? page : null
}

const storage = {
  read(key, fallback) {
    try {
      const value = localStorage.getItem(key)
      return value ? JSON.parse(value) : fallback
    } catch (error) {
      console.warn(`Impossible de lire la donnée locale "${key}".`, error)
      return fallback
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.warn(`Impossible d’enregistrer la donnée locale "${key}".`, error)
    }
  },
}

function App() {
  const [vehicles, setVehicles] = useState([])
  const [orders, setOrders] = useState([])
  const [favorites, setFavorites] = useState(() => storage.read('reseacess-favorites', []))
  const [user, setUser] = useState(null)
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [dialog, setDialog] = useState('')
  const [authPage, setAuthPage] = useState(getAuthPageFromLocation)
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('Toutes les marques')
  const [yearFilter, setYearFilter] = useState('Toutes les années')
  const [fuelFilter, setFuelFilter] = useState('Tous les carburants')
  const [maxPrice, setMaxPrice] = useState('all')
  const [showAllVehicles, setShowAllVehicles] = useState(false)
  const [sortBy, setSortBy] = useState('recent')
  const [showFavorites, setShowFavorites] = useState(false)
  const [adminView, setAdminView] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [activeSection, setActiveSection] = useState('accueil')
  const [toast, setToast] = useState('')

  useEffect(() => storage.write('reseacess-favorites', favorites), [favorites])
  useEffect(() => {
    let active = true
    api.vehicles.list()
      .then((catalogue) => { if (active) setVehicles(catalogue) })
      .catch((error) => {
        console.error('Impossible de charger le catalogue depuis le serveur.', error)
        if (active) notify('Le catalogue est momentanément indisponible.')
      })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!api.auth.hasToken()) return undefined
    let active = true
    api.auth.me()
      .then((currentUser) => {
        if (!active) return
        setUser(currentUser)
        if (currentUser.role === 'ADMIN') setAdminView(true)
      })
      .catch((error) => {
        api.auth.clearSession()
        if (active && error.status !== 401) {
          console.error('Impossible de vérifier la session.', error)
          notify('La session utilisateur n’a pas pu être vérifiée.')
        }
      })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!user) return undefined
    if (user.role === 'ADMIN' && !adminView) return undefined
    if (user.role === 'CUSTOMER' && dialog !== 'account') return undefined

    let active = true
    const loadOrders = user.role === 'ADMIN' ? api.admin.orders() : api.customer.orders()
    loadOrders
      .then((nextOrders) => { if (active) setOrders(nextOrders) })
      .catch((error) => {
        console.error('Impossible de charger les commandes.', error)
        if (active) notify('Les commandes n’ont pas pu être chargées.')
      })
    return () => { active = false }
  }, [user, adminView, dialog])
  useEffect(() => {
    function syncAuthPage() {
      setAuthPage(getAuthPageFromLocation())
    }

    window.addEventListener('popstate', syncAuthPage)
    return () => window.removeEventListener('popstate', syncAuthPage)
  }, [])
  useEffect(() => {
    document.title = authPage === 'connexion'
      ? 'Connexion | ReseAcess Mobile'
      : authPage === 'inscription'
        ? 'Inscription | ReseAcess Mobile'
        : siteTitle
  }, [authPage])
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3600)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    function updateActiveSection() {
      const sections = ['accueil', 'catalogue', 'fonctionnement', 'engagement', 'contact']
      const current = sections
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .filter((section) => section.getBoundingClientRect().top <= 150)
        .pop()
      if (current) setActiveSection(current.id)
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true })
    updateActiveSection()
    return () => window.removeEventListener('scroll', updateActiveSection)
  }, [])
  useEffect(() => {
    if (!mobileMenu) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setMobileMenu(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenu])

  const brands = useMemo(() => ['Toutes les marques', ...new Set(vehicles.map((vehicle) => vehicle.brand))], [vehicles])
  const years = useMemo(() => ['Toutes les années', ...new Set(vehicles.map((vehicle) => String(vehicle.year)))], [vehicles])
  const fuels = useMemo(() => ['Tous les carburants', ...new Set(vehicles.map((vehicle) => vehicle.fuel))], [vehicles])
  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return vehicles
      .filter((vehicle) => !showFavorites || favorites.includes(vehicle.id))
      .filter((vehicle) => brandFilter === 'Toutes les marques' || vehicle.brand === brandFilter)
      .filter((vehicle) => yearFilter === 'Toutes les années' || String(vehicle.year) === yearFilter)
      .filter((vehicle) => fuelFilter === 'Tous les carburants' || vehicle.fuel === fuelFilter)
      .filter((vehicle) => maxPrice === 'all' || vehicle.price <= Number(maxPrice))
      .filter((vehicle) => !term || `${vehicle.brand} ${vehicle.model} ${vehicle.year}`.toLocaleLowerCase('fr').includes(term))
      .sort((a, b) => sortBy === 'price' ? a.price - b.price : b.year - a.year)
  }, [vehicles, search, brandFilter, yearFilter, fuelFilter, maxPrice, sortBy, showFavorites, favorites])
  const visibleVehicles = showAllVehicles ? filteredVehicles : filteredVehicles.slice(0, 5)

  function notify(message) {
    setToast(message)
  }

  function navigateAuthPage(page, replace = false) {
    const url = new URL(window.location.href)
    if (page) url.searchParams.set('page', page)
    else url.searchParams.delete('page')
    url.hash = ''
    window.history[replace ? 'replaceState' : 'pushState']({}, '', `${url.pathname}${url.search}${url.hash}`)
    setAuthPage(page)
    setMobileMenu(false)
  }

  function toggleFavorite(id) {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  function scrollToCatalog() {
    setAdminView(false)
    setMobileMenu(false)
    window.setTimeout(() => document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' }), 0)
  }

  function openOrder(vehicle) {
    setSelectedVehicle(vehicle)
    setDialog('order')
  }

  async function placeOrder(formData) {
    const order = await api.orders.create({ ...formData, vehicleId: selectedVehicle.id })
    setDialog('')
    setSelectedVehicle(null)
    notify(`Demande ${order.orderNumber} envoyée. Notre équipe vous recontactera.`)
  }

  async function signIn(formData) {
    const nextUser = formData.mode === 'register'
      ? await api.auth.register(formData)
      : await api.auth.login({ email: formData.email, password: formData.password })
    setUser(nextUser)
    if (nextUser.role === 'ADMIN') setAdminView(true)
    navigateAuthPage(null, true)
    notify(`Bienvenue ${nextUser.name} !`)
  }

  async function updateOrderStatus(orderNumber, status) {
    try {
      const updatedOrder = await api.admin.updateOrderStatus(orderNumber, status)
      setOrders((current) => current.map((order) => order.orderNumber === orderNumber ? updatedOrder : order))
      notify(`Commande ${orderNumber} mise à jour.`)
    } catch (error) {
      console.error('Impossible de mettre à jour le statut de la commande.', error)
      notify(error.message)
    }
  }

  async function createVehicle(vehicle) {
    try {
      const images = await api.admin.uploadVehicleImages(vehicle.imageFiles)
      const { imageFiles: _imageFiles, ...vehicleDetails } = vehicle
      const createdVehicle = await api.admin.createVehicle({ ...vehicleDetails, image: images[0], images })
      setVehicles((current) => [createdVehicle, ...current])
      setDialog('')
      notify('Véhicule ajouté au catalogue.')
    } catch (error) {
      console.error('Impossible d’ajouter le véhicule.', error)
      notify(error.message)
    }
  }

  function signOut() {
    api.auth.clearSession()
    setUser(null)
    setOrders([])
    setAdminView(false)
    setDialog('')
    notify('Vous êtes déconnecté.')
  }

  if (authPage) {
    return (
      <AuthPage
        key={authPage}
        mode={authPage === 'inscription' ? 'register' : 'auth'}
        onClose={() => navigateAuthPage(null, true)}
        onSwitch={(mode) => navigateAuthPage(mode === 'register' ? 'inscription' : 'connexion')}
        onSubmit={signIn}
      />
    )
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand-lockup" href="#accueil" onClick={() => setAdminView(false)} aria-label="ReseAcess, accueil">
            <span className="brand-mark">R<span>.</span></span>
            <span className="brand-name">reseacess<span>IMPORTATION AUTOMOBILE</span></span>
          </a>
          <button className="mobile-menu-button" onClick={() => setMobileMenu((open) => !open)} aria-label={mobileMenu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={mobileMenu}>
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`main-nav ${mobileMenu ? 'is-open' : ''}`}>
            <a className={activeSection === 'accueil' ? 'active' : ''} aria-current={activeSection === 'accueil' ? 'page' : undefined} href="#accueil" onClick={() => { setAdminView(false); setMobileMenu(false) }}><CarFront size={15} /> Accueil</a>
            <a className={activeSection === 'catalogue' ? 'active' : ''} aria-current={activeSection === 'catalogue' ? 'page' : undefined} href="#catalogue" onClick={() => setMobileMenu(false)}><CarFront size={15} /> Catalogue</a>
            <a className={activeSection === 'fonctionnement' ? 'active' : ''} aria-current={activeSection === 'fonctionnement' ? 'page' : undefined} href="#fonctionnement" onClick={() => setMobileMenu(false)}><CircleHelp size={15} /> Comment ça marche ?</a>
            <a className={activeSection === 'engagement' ? 'active' : ''} aria-current={activeSection === 'engagement' ? 'page' : undefined} href="#engagement" onClick={() => setMobileMenu(false)}><UserRound size={15} /> À propos</a>
            <button onClick={() => { setMobileMenu(false); setDialog('tracking') }}><MapPin size={15} /> Suivi de commande</button>
            <a className={activeSection === 'contact' ? 'active' : ''} aria-current={activeSection === 'contact' ? 'page' : undefined} href="#contact" onClick={() => setMobileMenu(false)}><Headphones size={15} /> Contact</a>
            <button className="mobile-register" onClick={() => navigateAuthPage('inscription')}><UserRound size={15} /> Créer un compte</button>
          </nav>
          <div className="header-actions">
            <button className="country-button" aria-label="Langue : français" title="Français">
              <span className="french-flag"><i /><i /><i /></span>
            </button>
            {user ? (
              <button className="account-button" onClick={() => user.role === 'ADMIN' ? setAdminView((current) => !current) : setDialog('account')}>
                <span className="avatar">{user.name?.charAt(0)?.toUpperCase() || 'R'}</span>
                <span>{user.role === 'ADMIN' ? 'Administration' : 'Mon espace'}</span>
                <ChevronDown size={15} />
              </button>
            ) : (
              <button className="sign-in-button" onClick={() => navigateAuthPage('connexion')}><UserRound size={17} /> Connexion</button>
            )}
            <button className="header-cta" onClick={() => user ? user.role === 'ADMIN' ? setAdminView((current) => !current) : setDialog('account') : navigateAuthPage('inscription')}><UserRound size={15} /> {user ? 'Mon espace' : 'Créer un compte'}</button>
          </div>
        </div>
      </header>

      {adminView && user?.role === 'ADMIN' ? (
        <AdminDashboard
          orders={orders}
          vehicles={vehicles}
          updateOrderStatus={updateOrderStatus}
          onBack={() => setAdminView(false)}
          onAddVehicle={() => setDialog('vehicle')}
        />
      ) : (
        <main>
          <section className="hero" id="accueil">
            <div className="hero-photo" />
            <div className="hero-shade" />
            <div className="hero-inner page-container">
              <div className="hero-copy">
                <div className="eyebrow light"><span /> IMPORTATION AUTOMOBILE · POLOGNE → CAMEROUN</div>
                <h1>Votre voiture en Europe,<br /><em>à portée de main en Afrique !</em></h1>
                <p>Achetez, importez et roulez en toute confiance avec ReseAcess Mobile, votre partenaire automobile Pologne – Cameroun.</p>
                <div className="hero-buttons">
                  <button type="button" className="hero-catalogue-cta" onClick={scrollToCatalog}>Découvrir notre catalogue <ArrowRight size={16} /></button>
                </div>
                <div className="hero-trust"><span><ShieldCheck size={16} /> Achat sécurisé et transparent</span><span><CarFront size={16} /> Véhicules d’Europe (Pologne)</span><span><Headphones size={16} /> Accompagnement professionnel</span></div>
              </div>
            </div>
          </section>

          <section className="trust-strip page-container" aria-label="Nos engagements">
            <div><CarFront /><strong>{vehicles.length}</strong><span>Véhicules au catalogue</span></div>
            <div><MapPin /><strong>Pologne</strong><span>Pays d’origine</span></div>
            <div><Trophy /><strong>Direct</strong><span>Paiement au fournisseur</span></div>
            <div><Headphones /><strong>À vos côtés</strong><span>À chaque étape</span></div>
            <div className="trust-banner"><span>Importez en toute sérénité !</span><ArrowRight size={20} /></div>
          </section>

          <section className="catalog-section page-container" id="catalogue">
            <div className="section-heading">
              <div>
                <div className="eyebrow"><span /> NOTRE SÉLECTION</div>
                <h2>Véhicules <em>populaires</em></h2>
                <p>Une sélection de véhicules proposés par nos partenaires en Europe.</p>
              </div>
              <button className={`favorites-toggle ${showFavorites ? 'active' : ''}`} aria-pressed={showFavorites} onClick={() => setShowFavorites((current) => !current)}>
                <Heart size={17} fill={showFavorites ? 'currentColor' : 'none'} /> Mes favoris <span>{favorites.length}</span>
              </button>
            </div>

            <div className="catalog-toolbar">
              <label className="search-control"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Marque, modèle, année..." aria-label="Rechercher un véhicule" /></label>
              <label className="select-control"><SlidersHorizontal size={17} /><select value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)} aria-label="Filtrer par marque">{brands.map((brand) => <option key={brand}>{brand}</option>)}</select><ChevronDown size={15} /></label>
              <label className="select-control budget-control"><Euro size={16} /><select value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} aria-label="Filtrer par budget"><option value="all">Tous les budgets</option><option value="20000">Jusqu’à 20 000 €</option><option value="30000">Jusqu’à 30 000 €</option><option value="40000">Jusqu’à 40 000 €</option></select><ChevronDown size={15} /></label>
              <label className="select-control"><CalendarDays size={16} /><select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} aria-label="Filtrer par année">{years.map((year) => <option key={year}>{year}</option>)}</select><ChevronDown size={15} /></label>
              <label className="select-control"><Fuel size={16} /><select value={fuelFilter} onChange={(event) => setFuelFilter(event.target.value)} aria-label="Filtrer par carburant">{fuels.map((fuel) => <option key={fuel}>{fuel}</option>)}</select><ChevronDown size={15} /></label>
              <label className="select-control sort-control"><select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Trier les véhicules"><option value="recent">Plus récents</option><option value="price">Prix croissant</option></select><ChevronDown size={15} /></label>
              <span className="result-count">{filteredVehicles.length} véhicule{filteredVehicles.length !== 1 ? 's' : ''}</span>
            </div>

            {filteredVehicles.length ? (
              <div className={`vehicle-grid ${showAllVehicles ? 'show-all' : 'popular-grid'}`}>
                {visibleVehicles.map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    favorite={favorites.includes(vehicle.id)}
                    onFavorite={() => toggleFavorite(vehicle.id)}
                    onDetails={() => setSelectedVehicle(vehicle)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state"><Search size={25} /><h3>Aucun véhicule trouvé</h3><p>Essayez une autre recherche ou consultez tout le catalogue.</p><button className="button button-outline" onClick={() => { setSearch(''); setBrandFilter('Toutes les marques'); setYearFilter('Toutes les années'); setFuelFilter('Tous les carburants'); setMaxPrice('all'); setShowFavorites(false); setShowAllVehicles(false) }}>Réinitialiser les filtres</button></div>
            )}
            {filteredVehicles.length > 5 && <button className="view-catalogue" onClick={() => setShowAllVehicles((current) => !current)}>{showAllVehicles ? 'Voir les véhicules populaires' : 'Voir tout le catalogue'} <ArrowRight size={15} /></button>}
            <div className="catalog-footnote"><CircleHelp size={15} /> Prix affichés en euros. Les frais de transport et d’importation sont estimés séparément selon votre destination.</div>
          </section>

          <section className="promise-section" id="fonctionnement">
            <div className="page-container promise-inner">
              <div className="promise-copy">
                <div className="eyebrow light"><span /> SIMPLE, HUMAIN, TRANSPARENT</div>
                <h2>De la Pologne<br />jusqu’à <em>chez vous.</em></h2>
                <p>Un projet d’importation peut sembler complexe. Nous le rendons plus clair, avec un suivi personnalisé et des informations à chaque étape.</p>
                <a className="button button-light" href="#contact">Parlons de votre projet <ArrowRight size={16} /></a>
              </div>
              <div className="steps-list">
                {[
                  ['01', 'Choisissez', 'Parcourez les véhicules et partagez-nous votre projet.'],
                  ['02', 'Confirmez', 'Nous vérifions la disponibilité et vous guidons pour la suite.'],
                  ['03', 'Suivez', 'Le fournisseur confirme le paiement, puis nous vous informons de l’expédition.'],
                  ['04', 'Réceptionnez', 'Suivez l’arrivée et préparez les formalités dans votre pays.'],
                ].map(([number, title, description]) => (
                  <div className="step-row" key={number}><span className="step-number">{number}</span><div><h3>{title}</h3><p>{description}</p></div><ArrowRight size={17} /></div>
                ))}
              </div>
            </div>
          </section>

          <section className="assurance-section page-container" id="engagement">
            <div className="assurance-icon"><BadgeCheck size={27} /></div>
            <div><div className="eyebrow">NOTRE ENGAGEMENT</div><h2>Vous accompagner, sans zone d’ombre.</h2><p>Votre paiement est effectué directement auprès du fournisseur. ReseAcess enregistre votre déclaration et suit la confirmation : la plateforme ne collecte pas les fonds.</p></div>
            <div className="assurance-rule" />
            <div className="assurance-note"><ShieldCheck size={19} /><span><strong>Des estimations, pas des promesses</strong><small>Les frais d’importation sont indicatifs et peuvent évoluer selon les règles en vigueur.</small></span></div>
          </section>
        </main>
      )}

      <footer className="site-footer" id="contact">
        <div className="footer-main page-container">
          <div className="footer-brand">
            <a className="brand-lockup footer-lockup" href="#accueil"><span className="brand-mark">R<span>.</span></span><span className="brand-name">reseacess<span>IMPORTATION AUTOMOBILE</span></span></a>
            <p>Votre projet automobile, accompagné de l’Europe à l’Afrique.</p>
          </div>
          <div className="footer-column"><h3>Découvrir</h3><a href="#catalogue">Nos véhicules</a><a href="#fonctionnement">Comment ça marche</a><a href="#contact">À propos</a></div>
          <div className="footer-column"><h3>Parlons de votre projet</h3><a href="mailto:contact@reseacess.com">contact@reseacess.com</a><a href="https://wa.me/" target="_blank" rel="noreferrer">Nous écrire sur WhatsApp</a><span>Douala, Cameroun</span></div>
          <div className="footer-note"><ShieldCheck size={20} /><span>Le paiement du véhicule est effectué directement auprès du fournisseur.</span></div>
        </div>
        <div className="footer-bottom page-container"><span>© 2026 ReseAcess Mobile. Tous droits réservés.</span><button onClick={() => navigateAuthPage('connexion')}>Accès administration</button></div>
      </footer>

      {selectedVehicle && !dialog && (
        <VehicleDetails
          vehicle={selectedVehicle}
          favorite={favorites.includes(selectedVehicle.id)}
          onClose={() => setSelectedVehicle(null)}
          onFavorite={() => toggleFavorite(selectedVehicle.id)}
          onOrder={() => openOrder(selectedVehicle)}
        />
      )}
      {dialog === 'order' && selectedVehicle && <OrderDialog vehicle={selectedVehicle} onClose={() => setDialog('')} onSubmit={placeOrder} />}
      {dialog === 'tracking' && <TrackingDialog onClose={() => setDialog('')} />}
      {dialog === 'account' && <AccountDialog user={user} orders={orders} onClose={() => setDialog('')} onLogout={signOut} />}
      {dialog === 'vehicle' && <VehicleDialog onClose={() => setDialog('')} onSubmit={createVehicle} />}
      {toast && <div className="toast"><span><Check size={16} /></span>{toast}</div>}
    </>
  )
}

function VehicleCard({ vehicle, favorite, onFavorite, onDetails }) {
  return (
    <article className="vehicle-card">
      <button className="vehicle-image-button" onClick={onDetails} aria-label={`Voir ${vehicle.brand} ${vehicle.model}`}>
        <img src={vehicle.image} alt={`${vehicle.brand} ${vehicle.model}`} loading="lazy" />
        <span className="vehicle-tag">{vehicle.tag}</span>
      </button>
      <button className={`favorite-button ${favorite ? 'is-favorite' : ''}`} aria-pressed={favorite} onClick={onFavorite} aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}><Heart size={17} fill={favorite ? 'currentColor' : 'none'} /></button>
      <div className="vehicle-card-body">
        <div className="vehicle-card-title"><div><span className="vehicle-brand">{vehicle.brand}</span><h3>{vehicle.model}</h3></div><span className="vehicle-year">{vehicle.year}</span></div>
        <div className="vehicle-specs"><span><Gauge size={14} /> {vehicle.mileage.toLocaleString('fr-FR')} km</span><span><Fuel size={14} /> {vehicle.fuel}</span></div>
        <div className="vehicle-card-bottom"><div><strong>{euro.format(vehicle.price)}</strong><small>≈ {cfa.format(vehicle.price * 655.957)} FCFA</small></div><button onClick={onDetails} aria-label="Voir les détails"><ArrowRight size={18} /></button></div>
      </div>
    </article>
  )
}

function VehicleDetails({ vehicle, favorite, onClose, onFavorite, onOrder }) {
  const images = vehicle.images?.length ? vehicle.images : [vehicle.image]
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const activeImage = images[activeImageIndex] || vehicle.image

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="vehicle-detail-modal" role="dialog" aria-modal="true" aria-label={`Détails ${vehicle.brand} ${vehicle.model}`}>
        <button className="modal-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        <div className="detail-gallery">
          <div className="detail-image"><img src={activeImage} alt={`${vehicle.brand} ${vehicle.model} — photo ${activeImageIndex + 1}`} /><span className="vehicle-tag">{vehicle.tag}</span>{images.length > 1 && <span className="detail-image-count">{activeImageIndex + 1} / {images.length}</span>}</div>
          {images.length > 1 && <div className="detail-thumbnails" role="group" aria-label="Photos du véhicule">{images.map((image, index) => <button type="button" className={index === activeImageIndex ? 'is-active' : ''} key={`${image}-${index}`} aria-label={`Afficher la photo ${index + 1}`} aria-pressed={index === activeImageIndex} onClick={() => setActiveImageIndex(index)}><img src={image} alt="" /></button>)}</div>}
        </div>
        <div className="detail-content">
          <div className="eyebrow"><span /> RÉF. {vehicle.id}</div>
          <div className="detail-title-row"><div><p>{vehicle.brand}</p><h2>{vehicle.model}</h2></div><button className={`favorite-button detail-favorite ${favorite ? 'is-favorite' : ''}`} onClick={onFavorite} aria-label="Ajouter aux favoris"><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /></button></div>
          <div className="detail-price">{euro.format(vehicle.price)} <small>≈ {cfa.format(vehicle.price * 655.957)} FCFA</small></div>
          <p className="detail-description">{vehicle.description}</p>
          <div className="detail-spec-grid">
            <Spec label="Année" value={vehicle.year} /><Spec label="Kilométrage" value={`${vehicle.mileage.toLocaleString('fr-FR')} km`} />
            <Spec label="Carburant" value={vehicle.fuel} /><Spec label="Transmission" value={vehicle.transmission} />
            <Spec label="Motorisation" value={vehicle.engine} /><Spec label="Couleur" value={vehicle.color} />
          </div>
          <div className="detail-location"><Truck size={17} /><span><strong>Situé à {vehicle.city}</strong><small>Disponibilité à confirmer auprès du fournisseur.</small></span></div>
          <button className="button button-primary detail-order" onClick={onOrder}>Demander une commande <ArrowRight size={17} /></button>
          <p className="payment-disclaimer"><ShieldCheck size={14} /> Le paiement se fait directement au fournisseur, après confirmation.</p>
        </div>
      </section>
    </div>
  )
}

function Spec({ label, value }) {
  return <div className="detail-spec"><span>{label}</span><strong>{value}</strong></div>
}

function OrderDialog({ vehicle, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: 'Cameroun', city: '', note: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  async function submit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Veuillez renseigner votre nom, votre e-mail et votre téléphone.')
      return
    }
    setIsSubmitting(true)
    setError('')
    try {
      await onSubmit(form)
    } catch (submitError) {
      console.error('Impossible d’envoyer la demande de commande.', submitError)
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }
  return (
    <Modal onClose={onClose} title="Votre demande de commande" subtitle={`${vehicle.brand} ${vehicle.model} · ${euro.format(vehicle.price)}`}>
      <form className="dialog-form" onSubmit={submit}>
        <div className="form-notice"><Clock3 size={17} /><span>Un conseiller vérifiera la disponibilité et vous contactera avant toute étape de paiement.</span></div>
        <div className="form-grid"><Field label="Nom complet *"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Votre nom" /></Field><Field label="E-mail *"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="vous@exemple.com" /></Field><Field label="Téléphone *"><input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+237 6XX XXX XXX" /></Field><Field label="Pays de destination"><select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}><option>Cameroun</option><option>Gabon</option><option>Congo</option><option>République démocratique du Congo</option><option>Tchad</option><option>Côte d’Ivoire</option><option>Sénégal</option></select></Field></div>
        <Field label="Ville de destination"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Ex. Douala" /></Field>
        <Field label="Votre message (facultatif)"><textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Une question ou un détail à préciser ?" rows="3" /></Field>
        {error && <p className="form-error">{error}</p>}
        <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Envoi en cours…' : 'Envoyer ma demande'} <ArrowRight size={17} /></button>
        <p className="form-legal">Cette demande ne constitue pas un paiement ni une réservation définitive.</p>
      </form>
    </Modal>
  )
}

function AuthPage({ mode, onClose, onSwitch, onSubmit }) {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('Cameroun')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [registerStep, setRegisterStep] = useState(1)
  const [error, setError] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isRegister = mode === 'register'

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  async function submit(event) {
    event.preventDefault()
    if (isRegister && registerStep === 1) {
      setRegisterStep(2)
      return
    }
    if (isRegister && password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    setIsSubmitting(true)
    setError('')
    try {
      await onSubmit({
        email,
        name: name.trim(),
        phone,
        country,
        password,
        mode: isRegister ? 'register' : 'login',
      })
    } catch (submitError) {
      console.error('Échec de l’authentification.', submitError)
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className={`auth-page ${isRegister ? 'auth-page-register' : 'auth-page-login'}`}>
      <section className="auth-visual">
        <img className="auth-visual-image" src="https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1600&q=85" alt="" />
        <div className="auth-visual-shade" />
        <div className="auth-visual-top">
          <button type="button" className="auth-brand" onClick={onClose} aria-label="Retour à l’accueil ReseAcess">
            <span className="auth-brand-mark">R<span>.</span></span>
            <span className="auth-brand-name">reseacess<small>IMPORTATION AUTOMOBILE</small></span>
          </button>
          <span className="auth-brand-tagline">Importez · Conduisez · Réalisez vos rêves</span>
        </div>
        <div className="auth-visual-copy">
          {isRegister ? (
            <>
              <p className="auth-kicker">REJOIGNEZ NOTRE COMMUNAUTÉ</p>
              <h2>Votre projet automobile commence <em>ici.</em></h2>
              <ul className="auth-benefits">
                <li><CheckCircle2 /> Accédez à notre catalogue de véhicules</li>
                <li><CheckCircle2 /> Retrouvez vos demandes d’achat</li>
                <li><CheckCircle2 /> Suivez votre commande à chaque étape</li>
              </ul>
            </>
          ) : (
            <>
              <p className="auth-kicker">POLOGNE → CAMEROUN</p>
              <h2>Votre voiture en Europe,<br /><em>à portée de main au Cameroun !</em></h2>
              <ul className="auth-benefits">
                <li><ShieldCheck /> Achat sécurisé et transparent</li>
                <li><CarFront /> Importation fiable depuis la Pologne</li>
                <li><Headphones /> Accompagnement personnalisé</li>
              </ul>
            </>
          )}
        </div>
        <p className="auth-visual-footer">© {currentYear} ReseAcess Mobile</p>
      </section>

      <section className="auth-panel">
        <button type="button" className="auth-back" onClick={onClose}><ArrowLeft size={17} /> Retour au site</button>
        {isRegister ? (
          <div className="auth-card auth-register-card">
            <div className="auth-progress" aria-label={`Étape ${registerStep} sur 2`}>
              <div className={`auth-progress-step ${registerStep === 1 ? 'is-active' : 'is-complete'}`}><span>1</span><small>Vos informations</small></div>
              <div className="auth-progress-line" />
              <div className={`auth-progress-step ${registerStep >= 2 ? 'is-active' : ''}`}><span>2</span><small>Confirmation</small></div>
            </div>
            <div className="auth-card-heading">
              <div className="auth-icon"><UserRoundPlus size={23} /></div>
              <p className="auth-kicker">INSCRIPTION CLIENT</p>
              <h1>{registerStep === 1 ? 'Créez votre compte' : 'Sécurisez votre compte'}</h1>
              <p>{registerStep === 1 ? 'Quelques informations pour commencer.' : 'Choisissez un mot de passe pour votre espace client.'}</p>
            </div>
            <form className="auth-form" onSubmit={submit}>
              {registerStep === 1 ? (
                <div className="auth-fields-grid auth-step-content" key="details">
                  <AuthField id="register-name" label="Nom complet" icon={<UserRound size={17} />}>
                    <input id="register-name" autoFocus autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Votre nom et prénom" />
                  </AuthField>
                  <AuthField id="register-email" label="E-mail" icon={<Mail size={17} />}>
                    <input id="register-email" autoComplete="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@exemple.com" />
                  </AuthField>
                  <AuthField id="register-phone" label="Téléphone" icon={<Phone size={17} />}>
                    <input id="register-phone" autoComplete="tel" required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+237 6 12 34 56 78" />
                  </AuthField>
                  <AuthField id="register-country" label="Pays de résidence" icon={<Globe size={17} />}>
                    <select id="register-country" value={country} onChange={(event) => setCountry(event.target.value)}>
                      <option>Cameroun</option>
                      <option>Côte d’Ivoire</option>
                      <option>Sénégal</option>
                      <option>France</option>
                      <option>Autre</option>
                    </select>
                  </AuthField>
                </div>
              ) : (
                <div className="auth-step-content" key="security">
                  <AuthField id="register-password" label="Mot de passe" icon={<LockKeyhole size={17} />}>
                    <input id="register-password" autoComplete="new-password" required minLength={8} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} placeholder="8 caractères minimum" />
                    <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                  </AuthField>
                  <AuthField id="register-confirm-password" label="Confirmer le mot de passe" icon={<LockKeyhole size={17} />}>
                    <input id="register-confirm-password" autoComplete="new-password" required minLength={8} type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setError('') }} placeholder="Confirmez votre mot de passe" />
                    <button className="auth-password-toggle" type="button" onClick={() => setShowConfirmPassword((current) => !current)} aria-label={showConfirmPassword ? 'Masquer la confirmation' : 'Afficher la confirmation'}>{showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                  </AuthField>
                  <label className="auth-terms"><input required type="checkbox" /> <span>J’accepte les conditions d’utilisation et la politique de confidentialité.</span></label>
                  {error && <p className="auth-error" role="alert">{error}</p>}
                </div>
              )}
              {registerStep === 1 ? (
                <button className="auth-submit" type="submit" disabled={isSubmitting}>Continuer <ArrowRight size={18} /></button>
              ) : (
                <div className="auth-form-actions">
                  <button className="auth-secondary-button" type="button" onClick={() => { setRegisterStep(1); setError('') }}><ArrowLeft size={17} /> Retour</button>
                  <button className="auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Création en cours…' : 'Créer mon compte'} <UserRoundPlus size={18} /></button>
                </div>
              )}
            </form>
            <p className="auth-switch">Déjà un compte ? <button type="button" onClick={() => onSwitch('auth')}>Se connecter</button></p>
          </div>
        ) : (
          <div className="auth-card auth-login-card">
            <div className="auth-card-heading">
              <div className="auth-icon"><LockKeyhole size={23} /></div>
              <p className="auth-kicker">ESPACE CLIENT</p>
              <h1>Connexion</h1>
              <p>Accédez à votre compte ReseAcess Mobile</p>
            </div>
            <form className="auth-form" onSubmit={submit}>
              <AuthField id="login-email" label="Adresse e-mail" icon={<Mail size={17} />}>
                <input id="login-email" autoFocus autoComplete="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@exemple.com" />
              </AuthField>
              <AuthField id="login-password" label="Mot de passe" icon={<LockKeyhole size={17} />}>
                <input id="login-password" autoComplete="current-password" required minLength={8} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Votre mot de passe" />
                <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </AuthField>
              <button className="auth-forgot" type="button" onClick={() => setForgotMessage('Contactez contact@reseacess.com pour réinitialiser votre mot de passe.')}>Mot de passe oublié ?</button>
              {forgotMessage && <p className="auth-help-note" role="status">{forgotMessage}</p>}
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button className="auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Connexion en cours…' : 'Se connecter'} <ArrowRight size={18} /></button>
            </form>
            <p className="auth-switch">Vous n’avez pas de compte ? <button type="button" onClick={() => onSwitch('register')}>Créer un compte</button></p>
          </div>
        )}
      </section>
    </main>
  )
}

function AuthField({ id, label, icon, children }) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label} <strong>*</strong></label>
      <div className="auth-input-wrap">
        {icon}
        {children}
      </div>
    </div>
  )
}

function TrackingDialog({ onClose }) {
  const [reference, setReference] = useState('')
  const [email, setEmail] = useState('')
  const [searchedOrder, setSearchedOrder] = useState(null)
  const [error, setError] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  async function searchOrder(event) {
    event.preventDefault()
    setIsSearching(true)
    setSearchedOrder(null)
    setError('')
    try {
      setSearchedOrder(await api.orders.track(reference.trim(), email.trim()))
    } catch (searchError) {
      console.error('Impossible de récupérer le suivi de commande.', searchError)
      setError(searchError.message)
    } finally {
      setIsSearching(false)
    }
  }

  const trackingStages = {
    DEMANDE_INITIALE: 0,
    EN_ATTENTE_VALIDATION: 0,
    DISPONIBILITE_CONFIRMEE: 1,
    EN_ATTENTE_PAIEMENT: 1,
    PAIEMENT_A_VERIFIER: 2,
    PAIEMENT_CONFIRME: 2,
    VEHICULE_ACHETE: 2,
    EN_PREPARATION: 3,
    EXPEDIE: 3,
    EN_TRANSIT: 3,
    ARRIVE_DESTINATION: 4,
    EN_DEDOUANEMENT: 4,
    LIVRE: 4,
  }
  const currentStep = searchedOrder ? trackingStages[searchedOrder.status] ?? -1 : -1
  const destination = searchedOrder
    ? [searchedOrder.city, searchedOrder.country].filter(Boolean).join(', ') || 'Non renseignée'
    : ''

  return (
    <Modal onClose={onClose} title="Suivre ma commande" subtitle="Saisissez la référence reçue après votre demande ainsi que l’adresse e-mail utilisée.">
      <form className="dialog-form" onSubmit={searchOrder}>
        <Field label="Référence de commande">
          <input required value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Ex. RA-123456" />
        </Field>
        <Field label="Adresse e-mail">
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@exemple.com" />
        </Field>
        <button className="button button-primary form-submit" type="submit" disabled={isSearching}><Search size={16} /> {isSearching ? 'Recherche…' : 'Rechercher ma commande'}</button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
      {searchedOrder && (
        <div className="tracking-result" aria-live="polite">
          <div className="tracking-result-heading">
            <div><span>VOTRE COMMANDE</span><strong>{searchedOrder.orderNumber}</strong></div>
            <span className="status-pill">{statusNames[searchedOrder.status] || searchedOrder.status}</span>
          </div>
          <div className="tracking-car">
            {searchedOrder.image ? <img className="tracking-car-image" src={searchedOrder.image} alt={`Photo de ${searchedOrder.vehicle}`} /> : <div className="tracking-car-placeholder"><CarFront size={20} /></div>}
            <span><strong>{searchedOrder.vehicle}</strong><small>Destination : {destination}</small><small>Prix du véhicule : {euro.format(Number(searchedOrder.price))}</small></span>
          </div>
          <ol className="tracking-steps">
            {['Demande reçue', 'Disponibilité confirmée', 'Paiement vérifié', 'Véhicule expédié', 'Arrivée à destination'].map((step, index) => (
              <li className={index <= currentStep ? 'is-complete' : ''} key={step}><span>{index < currentStep ? <Check size={12} /> : index + 1}</span><small>{step}</small></li>
            ))}
          </ol>
          <p className="tracking-disclaimer">Le suivi réel sera disponible lorsque la commande sera prise en charge par notre équipe.</p>
        </div>
      )}
    </Modal>
  )
}

function AccountDialog({ user, orders, onClose, onLogout }) {
  const userOrders = orders
  return (
    <Modal className="account-modal" onClose={onClose} title={`Bonjour ${user?.name || ''}`} subtitle={user?.email}>
      <div className="account-orders">
        <h3>Mes commandes <span>{userOrders.length}</span></h3>
        {userOrders.length ? userOrders.map((order) => {
          const destination = [order.city, order.country].filter(Boolean).join(', ')
          return (
            <article className="account-order account-order-card" key={order.orderNumber}>
              <div className="account-order-cover">
                {order.image ? <img src={order.image} alt={`Photo de ${order.vehicle}`} /> : <CarFront size={27} />}
              </div>
              <div className="account-order-content">
                <div className="account-order-header">
                  <div><small>VÉHICULE COMMANDÉ</small><strong>{order.vehicle}</strong></div>
                  <span className="status-pill">{statusNames[order.status] || order.status}</span>
                </div>
                <div className="account-order-facts">
                  <div><small>Référence</small><strong>{order.orderNumber}</strong></div>
                  <div><small>Date de la demande</small><strong>{new Date(order.date).toLocaleDateString('fr-FR')}</strong></div>
                  <div><small>Destination</small><strong>{destination || 'Non renseignée'}</strong></div>
                  <div><small>Prix du véhicule</small><strong>{euro.format(Number(order.price))}</strong></div>
                </div>
              </div>
            </article>
          )
        }) : <div className="account-empty"><Bell size={20} /><p>Vos demandes de commande apparaîtront ici.</p></div>}
        <button className="button button-outline form-submit" onClick={onLogout}>Se déconnecter</button>
      </div>
    </Modal>
  )
}

function VehicleDialog({ onClose, onSubmit }) {
  const [form, setForm] = useState({ brand: '', model: '', year: currentYear, mileage: '', price: '', imageFiles: [], city: 'Varsovie, Pologne', fuel: 'Diesel', transmission: 'Automatique', tag: 'Nouveau', color: 'Non renseignée', engine: 'Non renseigné', description: 'Véhicule ajouté au catalogue ReseAcess.' })
  const [imageError, setImageError] = useState('')
  const [previewUrls, setPreviewUrls] = useState([])
  const previewUrlsRef = useRef([])

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })) }

  function selectImages(event) {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    if (files.length > 5) {
      setImageError('Vous pouvez ajouter jusqu’à 5 photos par véhicule.')
      event.target.value = ''
      return
    }
    if (files.some((file) => !['image/jpeg', 'image/png'].includes(file.type))) {
      setImageError('Choisissez des photos au format JPG ou PNG.')
      event.target.value = ''
      return
    }
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setImageError('Chaque photo ne doit pas dépasser 5 Mo.')
      event.target.value = ''
      return
    }
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    previewUrlsRef.current = files.map((file) => URL.createObjectURL(file))
    setPreviewUrls(previewUrlsRef.current)
    setImageError('')
    update('imageFiles', files)
  }

  async function submit(event) {
    event.preventDefault()
    if (!form.brand.trim() || !form.model.trim() || Number(form.price) <= 0 || !form.imageFiles.length) return
    await onSubmit({
      ...form,
      year: Number(form.year),
      mileage: Number(form.mileage) || 0,
      price: Number(form.price),
      featured: false,
    })
  }
  return <Modal onClose={onClose} title="Ajouter un véhicule" subtitle="Ajoutez les informations et jusqu’à 5 photos depuis votre appareil."><form className="dialog-form" onSubmit={submit}><div className="form-grid"><Field label="Marque"><input required value={form.brand} onChange={(e) => update('brand', e.target.value)} /></Field><Field label="Modèle"><input required value={form.model} onChange={(e) => update('model', e.target.value)} /></Field><Field label="Année"><input type="number" value={form.year} onChange={(e) => update('year', e.target.value)} /></Field><Field label="Kilométrage"><input type="number" value={form.mileage} onChange={(e) => update('mileage', e.target.value)} /></Field><Field label="Prix en EUR"><input required type="number" min="1" value={form.price} onChange={(e) => update('price', e.target.value)} /></Field><Field label="Carburant"><select value={form.fuel} onChange={(e) => update('fuel', e.target.value)}><option>Diesel</option><option>Essence</option><option>Hybride</option><option>Électrique</option></select></Field></div><label className="form-field vehicle-upload-field"><span>Photos du véhicule <small>JPG ou PNG · 5 photos max · 5 Mo par photo</small></span><input required type="file" multiple accept="image/jpeg,image/png" onChange={selectImages} /></label>{imageError && <p className="form-error" role="alert">{imageError}</p>}{previewUrls.length > 0 && <div className="vehicle-image-previews">{previewUrls.map((url, index) => <figure key={url}><img src={url} alt={`Aperçu de la photo ${index + 1} — ${form.brand} ${form.model}`} /><figcaption>{index === 0 ? 'Photo principale' : `Photo ${index + 1}`}</figcaption></figure>)}</div>}<button className="button button-primary form-submit" type="submit">Ajouter au catalogue <ArrowRight size={17} /></button></form></Modal>
}

function AdminDashboard({ orders, vehicles, updateOrderStatus, onBack, onAddVehicle }) {
  const activeOrders = orders.filter((order) => order.status !== 'LIVRE' && order.status !== 'ANNULE')
  const revenue = orders.filter((order) => order.status === 'PAIEMENT_CONFIRME' || order.status === 'VEHICULE_ACHETE' || order.status === 'LIVRE').reduce((total, order) => total + Number(order.price || 0), 0)
  return (
    <main className="admin-page page-container">
      <div className="admin-heading"><div><div className="eyebrow"><span /> ESPACE ADMINISTRATEUR</div><h1>Vue d’ensemble</h1><p>Suivez les opérations et les demandes de vos clients.</p></div><div className="admin-heading-actions"><button className="button button-outline" onClick={onBack}><ArrowLeft size={16} /> Retour au site</button></div></div>
      <div className="admin-metrics"><Metric icon={<Truck size={18} />} label="Véhicules au catalogue" value={vehicles.length} /><Metric icon={<Clock3 size={18} />} label="Demandes actives" value={activeOrders.length} /><Metric icon={<UserRound size={18} />} label="Demandes reçues" value={orders.length} /><Metric icon={<Euro size={18} />} label="Valeur confirmée" value={euro.format(revenue)} /></div>
      <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Demandes de commande</h2><p>Les paiements sont effectués directement au fournisseur.</p></div></div>
        {orders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Référence</th><th>Client</th><th>Véhicule</th><th>Destination</th><th>Prix véhicule</th><th>Statut</th></tr></thead><tbody>{orders.map((order) => <tr key={order.orderNumber}><td><strong>{order.orderNumber}</strong><small>{new Date(order.date).toLocaleDateString('fr-FR')}</small></td><td>{order.name}<small>{order.email}</small></td><td>{order.vehicle}</td><td>{order.city ? `${order.city}, ` : ''}{order.country}</td><td>{euro.format(Number(order.price))}</td><td><select value={order.status} onChange={(event) => updateOrderStatus(order.orderNumber, event.target.value)} aria-label={`Statut ${order.orderNumber}`}>{orderStatuses.map((status) => <option key={status} value={status}>{statusNames[status]}</option>)}</select></td></tr>)}</tbody></table></div> : <div className="admin-empty"><span><Bell size={22} /></span><strong>Aucune demande pour le moment</strong><p>Les nouvelles demandes de vos clients apparaîtront ici.</p></div>}
      </section>
      <section className="admin-panel inventory-panel"><div className="admin-panel-heading"><div><h2>Catalogue véhicules</h2><p>{vehicles.length} véhicules au catalogue.</p></div><button className="button button-primary" onClick={onAddVehicle}>Ajouter un véhicule <ArrowRight size={16} /></button></div><div className="inventory-list">{vehicles.slice(0, 5).map((vehicle) => <div className="inventory-item" key={vehicle.id}><img src={vehicle.image} alt="" /><div><strong>{vehicle.brand} {vehicle.model}</strong><small>{vehicle.id} · {vehicle.year} · {vehicle.city}</small></div><span>{euro.format(vehicle.price)}</span></div>)}</div></section>
      <div className="admin-disclaimer"><ShieldCheck size={17} /> Les modifications sont enregistrées dans la base de données. Les paiements sont effectués directement au fournisseur.</div>
    </main>
  )
}

function Metric({ icon, label, value }) {
  return <div className="metric-card"><span className="metric-icon">{icon}</span><div><span>{label}</span><strong>{value}</strong></div></div>
}

function Field({ label, children }) {
  return <label className="form-field"><span>{label}</span>{children}</label>
}

function Modal({ onClose, title, subtitle, children, className = '' }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`dialog-modal ${className}`.trim()} role="dialog" aria-modal="true" aria-label={title}>
        <button className="modal-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        <div className="dialog-heading"><div className="eyebrow"><span /> RESEACESS MOBILE</div><h2>{title}</h2><p>{subtitle}</p></div>
        {children}
      </section>
    </div>
  )
}

export default App
