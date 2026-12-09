ALTER TABLE "customer_replies" ADD CONSTRAINT "customer_replies_single_target_chk" CHECK (num_nonnulls("customer_replies"."inquiry_id", "customer_replies"."service_request_id") = 1);
--> statement-breakpoint
REVOKE ALL ON TABLE public.quotes, public.customer_replies, public.training_certificates, public.design_templates, public.email_campaigns, public.email_campaign_deliveries, public.subscribers FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.quotes, public.customer_replies, public.training_certificates, public.design_templates, public.email_campaigns, public.email_campaign_deliveries, public.subscribers TO service_role;
--> statement-breakpoint
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quotes_service_role_all" ON public.quotes FOR ALL TO service_role USING (true) WITH CHECK (true);
--> statement-breakpoint
ALTER TABLE public.customer_replies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "customer_replies_service_role_all" ON public.customer_replies FOR ALL TO service_role USING (true) WITH CHECK (true);
--> statement-breakpoint
ALTER TABLE public.training_certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "training_certificates_service_role_all" ON public.training_certificates FOR ALL TO service_role USING (true) WITH CHECK (true);
--> statement-breakpoint
ALTER TABLE public.design_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "design_templates_service_role_all" ON public.design_templates FOR ALL TO service_role USING (true) WITH CHECK (true);
--> statement-breakpoint
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "email_campaigns_service_role_all" ON public.email_campaigns FOR ALL TO service_role USING (true) WITH CHECK (true);
--> statement-breakpoint
ALTER TABLE public.email_campaign_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "email_campaign_deliveries_service_role_all" ON public.email_campaign_deliveries FOR ALL TO service_role USING (true) WITH CHECK (true);