export type Offer = {
 id: string; title: string; partner: string; plan: string; status: string;
 duration_months: number | null; offer_type: string | null; eligibility_type: string | null;
 countries: string[] | null; countries_complete: boolean | null; eligible_devices: string[] | null;
 offer_price: number | null; renewal_price: number | null; currency: string | null;
 storage_gb: number | null; starts_at: string | null; ends_at: string | null;
 redeem_before: string | null; reported_deadline: string | null; redeem_deadline_at?: string | null;
 purchase_required: boolean | null; payment_required: boolean | null; student_required: boolean | null;
 new_user_only: boolean | null; minimum_age: number | null; verification_method: string | null;
 redemption_method: string | null; redemption_limit: number | null; auto_renew: boolean | null;
 family_sharing: boolean | null; source_url: string; redeem_url: string | null;
 last_verified_at: string | null; notes: string; redemption_tested: boolean;
};
