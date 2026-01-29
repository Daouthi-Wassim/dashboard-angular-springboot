# 🚀 Frontend Angular - Guide de Démarrage

Application Angular pour la gestion de factures et devis avec design moderne.

## ✅ Ce qui a été créé

## 📋 Installation

### 1. Installer les Dépendances

```bash
cd C:\Users\ME\Downloads\test\frontend
npm install
```

Cela va installer :
- Angular 17
- PrimeNG + PrimeIcons
- Chart.js
- jsPDF
- XLSX
- Et toutes les dépendances

⏱️ **Temps estimé** : 2-3 minutes

---

## 🚀 Démarrage

### 1. Démarrer le Backend (si pas déjà fait)

✅ Backend doit tourner sur : **http://localhost:8082**

### 2. Démarrer le Frontend

```bash
cd C:\Users\ME\Downloads\test\frontend
npm start
```
✅ Frontend s'ouvrira automatiquement sur : **http://localhost:4200**

---

## 🔍 Vérifications

### 1. Vérifier la Connexion Backend

Ouvrir la console du navigateur (F12), vous devriez voir :
- Aucune erreur CORS
- Les appels API vers `http://localhost:8082/api`

## 📝 Prochaines Étapes

### Phase 1 : Composants de Base (À créer)
- [ ] Layout principal (Header + Sidebar + Content)
- [ ] Dashboard avec statistiques
- [ ] Page de liste des clients
- [ ] Formulaire client

### Phase 2 : Gestion des Factures
- [ ] Liste des factures
- [ ] Formulaire de création facture
- [ ] Aperçu facture
- [ ] Génération PDF

### Phase 3 : Gestion des Devis
- [ ] Liste des devis
- [ ] Formulaire de création devis
- [ ] Conversion devis → facture

### Phase 4 : Design & UX
- [ ] Animations
- [ ] Responsive design
- [ ] Dark mode (optionnel)


## 🔧 Configuration API

### Environnement de Développement

Fichier : `src/environments/environment.ts`
```typescript
apiUrl: 'http://localhost:8082/api'
```

### Environnement de Production

Fichier : `src/environments/environment.prod.ts`
```typescript
apiUrl: 'http://your-production-server.com/api'
```

---

## 📊 Fonctionnalités des Services

### InvoiceService
```typescript
// Calculs automatiques
calculateTotals(items, discountPercentage)
// Retourne : { subtotal, discountAmount, totalVat, totalAmount }

calculateItemAmounts(item)
// Calcule les montants pour une ligne
```

### QuoteService
```typescript
// Mêmes calculs que InvoiceService
calculateTotals(items, discountPercentage)
calculateItemAmounts(item)
```

### NotificationService
```typescript
success('Facture créée avec succès')
error('Erreur lors de la création')
warning('Attention : champ manquant')
info('Information importante')
```

---

## 🐛 Dépannage

### Erreur : "Cannot find module '@angular/core'"
```bash
npm install
```

### Erreur CORS
Vérifier que le backend est démarré et que CORS est configuré

### Port 4200 déjà utilisé
```bash
ng serve --port 4201
```
