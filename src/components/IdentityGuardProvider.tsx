'use client';
// =====================================================================
// COMMUNITY.WILDSAURA — Identity Guard Provider
// Client component that checks WildSaura Identity verification status.
// Unverified users are redirected to identity.wildsaura.com/verify.
// =====================================================================
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const IDENTITY_VERIFY_URL = 'https://identity.wildsaura.com';

interface Props {
  children: React.ReactNode;
}

export function IdentityGuardProvider({ children }: Props) {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Skip check for unauthenticated or anonymous users
      if (!user || user.isAnonymous) return;

      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (!snap.exists()) return;
        const d = snap.data();
        const isVerified =
          d?.verificationStatus === 'verified' ||
          d?.verified === true ||
          d?.isVerified === true;

        if (!isVerified) {
          const returnUrl = encodeURIComponent(window.location.href);
          window.location.href = `${IDENTITY_VERIFY_URL}/verify?return=${returnUrl}`;
        }
      } catch {
        // Fail-open: don't block users on Firestore errors
      }
    });

    return unsubscribe;
  }, []);

  return <>{children}</>;
}
