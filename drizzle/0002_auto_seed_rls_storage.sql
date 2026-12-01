-- ============================================================================
-- DanielsMrP Tech-Knowledge · migration 0002
--   1. dmp_ensure_default_data(): puts the default catalogue and site content
--      into the tables automatically, safely re-runnable.
--   2. Row Level Security on every table with public read of published rows
--      only. The website and dashboard connect with the owner role, which
--      bypasses RLS; anonymous Supabase clients get read-only public content.
--   3. Media upload buckets and policies when the Supabase storage schema is
--      present (skipped silently on plain PostgreSQL).
--
-- Apply after 0000 (schema) and 0001 (default data):
--   psql "$DATABASE_URL" -f drizzle/0002_auto_seed_rls_storage.sql
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 0. Roles used by the policies below. Supabase already provides these;
--    on plain PostgreSQL they are created as login-less groups so the same
--    migration applies unchanged. The website connects as the table owner and
--    therefore bypasses RLS.
-- ---------------------------------------------------------------------------
do $roles$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin bypassrls;
  end if;
end
$roles$;

-- ---------------------------------------------------------------------------
-- 1. Automatic default data
-- ---------------------------------------------------------------------------
create or replace function dmp_ensure_default_data() returns void
language plpgsql
security definer
as $$
begin
  -- Categories
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('CCTV & Surveillance', 'cctv-surveillance', 'IP cameras, NVRs and storage for reliable security coverage.', 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('Cables & Connectors', 'cables-connectors', 'Cat6 cable, trunking, RJ45 connectors and installation consumables.', 'https://images.pexels.com/photos/32698413/pexels-photo-32698413.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('Computer Accessories', 'computer-accessories', 'Adapters, docks, keyboards and repair components.', 'https://images.pexels.com/photos/9242899/pexels-photo-9242899.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('MikroTik & Routers', 'mikrotik-routers', 'MikroTik routers, RouterBOARDs and licence-ready devices for ISPs and businesses.', 'https://images.pexels.com/photos/28348054/pexels-photo-28348054.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('Power & Backup', 'power-backup', 'UPS units, surge protection and backup power for critical equipment.', 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('Storage & Memory', 'storage-memory', 'SSDs, hard drives, RAM modules and surveillance-grade storage.', 'https://images.pexels.com/photos/17489157/pexels-photo-17489157.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('Switches & Networking', 'switches-networking', 'Managed, unmanaged and PoE switches plus patch panels.', 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;
  insert into categories (name, slug, description, image_url, sort_order, is_active)
  values ('WiFi Access Points', 'wifi-access-points', 'Ceiling and wall access points for hotels, schools and offices.', 'https://images.pexels.com/photos/29711663/pexels-photo-29711663.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600', 0, true)
  on conflict (slug) do nothing;

  -- Products (prices are integer UGX)
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('1TB NVMe SSD', '1tb-nvme-ssd', 'DMPSTO001', NULL, 'Fast NVMe storage for workstation upgrades and NVR/PC builds.', '', 310000, NULL, 10, '', '[]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('24 Port Cat6 Patch Panel', '24-port-patch-panel', 'DMPCAB002', (select id from categories where slug = 'cables-connectors'), 'Rack mount patch panel for structured cabling projects. Currently on back order.', 'Rack mount patch panel for structured cabling projects. Currently on back order.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 155000, NULL, 0, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["24 × Cat6 keystone ports","1U rack mount","Labelling strip included","Back order · 2 weeks"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('APC 1KVA Online UPS', 'apc-1kva-ups', 'DMPPWR001', (select id from categories where slug = 'power-backup'), 'True online UPS protecting routers, NVRs and servers from outages and surges.', 'True online UPS protecting routers, NVRs and servers from outages and surges.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 850000, NULL, 4, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["1000VA / 900W online topology","LCD status display","Automatic voltage regulation","Runtime expandable with external batteries"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('Cat6 Outdoor Cable — 305m Drum', 'cat6-outdoor-cable-305m', 'DMPCAB001', (select id from categories where slug = 'cables-connectors'), 'UV resistant external grade Cat6 drum for site cabling and CCTV runs.', 'UV resistant external grade Cat6 drum for site cabling and CCTV runs.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 245000, NULL, 20, 'https://images.pexels.com/photos/32698413/pexels-photo-32698413.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["305m full drum","Solid copper conductors","UV resistant jacket","Suitable for PoE runs"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('TP Link Deco X50 Mesh Router (2 pack)', 'deco-x50-mesh', 'DMPNET010', (select id from categories where slug = 'wifi-access-points'), 'Seamless mesh WiFi for homes and small offices with app management.', 'Seamless mesh WiFi for homes and small offices with app management.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 540000, NULL, 6, 'https://images.pexels.com/photos/32698507/pexels-photo-32698507.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["WiFi 6 mesh, 2 units","Up to 3,000 sq ft coverage","Parental controls and guest network","Wired backhaul ready"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('Hikvision 4MP ColorVu Bullet Camera', 'hikvision-colorvu-bullet', 'DMPCCTV002', (select id from categories where slug = 'cctv-surveillance'), 'Full colour night vision bullet camera for entrances and perimeter coverage.', 'Full colour night vision bullet camera for entrances and perimeter coverage.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 320000, NULL, 9, 'https://images.pexels.com/photos/96612/pexels-photo-96612.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["4MP full colour night vision","IP67 weather rated","Human/vehicle detection","H.265+ compression"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('Hikvision 2MP IR Dome Camera', 'hikvision-dome-2mp', 'DMPCCTV001', (select id from categories where slug = 'cctv-surveillance'), 'Indoor IR dome IP camera with 30m night vision and mobile viewing.', 'Indoor IR dome IP camera with 30m night vision and mobile viewing.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 185000, NULL, 18, 'https://images.pexels.com/photos/7364948/pexels-photo-7364948.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["2MP (1920 × 1080) resolution","30m IR range","ONVIF compatible with NVR","Mobile app remote viewing"]'::jsonb, true, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('Hikvision 8 Channel NVR with 1TB', 'hikvision-nvr-8ch', 'DMPCCTV003', (select id from categories where slug = 'cctv-surveillance'), 'Eight channel NVR with surveillance grade 1TB drive, pre installed.', 'Eight channel NVR with surveillance grade 1TB drive, pre installed.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 780000, 749000, 3, 'https://images.pexels.com/photos/5589597/pexels-photo-5589597.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["8 IP camera channels","1TB surveillance HDD included","HDMI + VGA output","Remote access via Hikvision mobile app"]'::jsonb, true, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('8GB DDR4 Laptop RAM Module', 'laptop-ram-8gb-ddr4', 'DMPSTO002', (select id from categories where slug = 'storage-memory'), 'Reliable DDR4 SODIMM upgrade for laptops · installed free in store.', 'Reliable DDR4 SODIMM upgrade for laptops · installed free in store.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 165000, NULL, 22, 'https://images.pexels.com/photos/9242899/pexels-photo-9242899.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["8GB DDR4 SODIMM","2666MHz","Free installation in store","Upgrade assessment included"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('MikroTik CRS326 24G Cloud Router Switch', 'mikrotik-crs326-24g', 'DMPMTK003', (select id from categories where slug = 'switches-networking'), '24 port managed gigabit switch with two SFP+ cages and RouterOS/SwOS dual boot.', '24 port managed gigabit switch with two SFP+ cages and RouterOS/SwOS dual boot.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 895000, NULL, 3, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["24 × Gigabit ports","2 × SFP+ 10Gbps","Managed VLAN and PoE planning","Silent desktop or rack layout"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('MikroTik hAP ac³ Dual Band Router', 'mikrotik-hap-ac3', 'DMPMTK001', (select id from categories where slug = 'mikrotik-routers'), 'Five port gigabit RouterOS home/office router with dual band WiFi and PoE out.', 'Five port gigabit RouterOS home/office router with dual band WiFi and PoE out.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 385000, NULL, 12, 'https://images.pexels.com/photos/28348054/pexels-photo-28348054.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["RouterOS v7 with full hotspot/mangle support","5 × Gigabit ports, PoE out on port 5","2.4/5GHz 802.11ac with external antennas","Ideal for hotspot vouchers and queues"]'::jsonb, true, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('MikroTik RB4011iGS+RM Router', 'mikrotik-rb4011igs', 'DMPMTK002', (select id from categories where slug = 'mikrotik-routers'), 'Rack mount 10 port gigabit router with SFP+ for high throughput business networks.', 'Rack mount 10 port gigabit router with SFP+ for high throughput business networks.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 720000, 685000, 4, 'https://images.pexels.com/photos/32698507/pexels-photo-32698507.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["10 × Gigabit Ethernet + 1 × SFP+","Quad core CPU for heavy routing","Rack mount ears included","Supports BGP, OSPF and MPLS"]'::jsonb, true, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('TP Link EAP610 AX1800 Access Point', 'tplink-eap610', 'DMPAP002', (select id from categories where slug = 'wifi-access-points'), 'Cost effective WiFi 6 ceiling AP with central management and captive portal.', 'Cost effective WiFi 6 ceiling AP with central management and captive portal.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 430000, 399000, 15, 'https://images.pexels.com/photos/4218546/pexels-photo-4218546.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["AX1800 dual band","Omada SDN central management","Captive portal and vouchers","PoE or DC powered"]'::jsonb, false, true)
  on conflict (slug) do nothing;
  insert into products (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
  values ('Ubiquiti UniFi U6+ Access Point', 'ubiquiti-u6-plus', 'DMPAP001', (select id from categories where slug = 'wifi-access-points'), 'WiFi 6 ceiling access point for dense office and hospitality coverage.', 'WiFi 6 ceiling access point for dense office and hospitality coverage.

  Supplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.

  Need help sizing this for your site? Send us the details and we will recommend the right specification.', 615000, NULL, 8, 'https://images.pexels.com/photos/29711663/pexels-photo-29711663.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=800', '["WiFi 6 (802.11ax) dual band","Up to 300+ concurrent clients","PoE powered with injection included","Managed via UniFi controller"]'::jsonb, true, true)
  on conflict (slug) do nothing;

  -- Product gallery images
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', '24-Port Cat6 Patch Panel', 0 from products p
  where p.slug = '24-port-patch-panel'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', '24-Port Cat6 Patch Panel', 1 from products p
  where p.slug = '24-port-patch-panel'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'APC 1KVA Online UPS', 0 from products p
  where p.slug = 'apc-1kva-ups'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'APC 1KVA Online UPS', 1 from products p
  where p.slug = 'apc-1kva-ups'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Cat6 Outdoor Cable — 305m Drum', 0 from products p
  where p.slug = 'cat6-outdoor-cable-305m'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Cat6 Outdoor Cable — 305m Drum', 1 from products p
  where p.slug = 'cat6-outdoor-cable-305m'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'TP-Link Deco X50 Mesh Router (2-pack)', 0 from products p
  where p.slug = 'deco-x50-mesh'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'TP-Link Deco X50 Mesh Router (2-pack)', 1 from products p
  where p.slug = 'deco-x50-mesh'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hikvision 4MP ColorVu Bullet Camera', 0 from products p
  where p.slug = 'hikvision-colorvu-bullet'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hikvision 4MP ColorVu Bullet Camera', 1 from products p
  where p.slug = 'hikvision-colorvu-bullet'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hikvision 2MP IR Dome Camera', 0 from products p
  where p.slug = 'hikvision-dome-2mp'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hikvision 2MP IR Dome Camera', 1 from products p
  where p.slug = 'hikvision-dome-2mp'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hikvision 8-Channel NVR with 1TB', 0 from products p
  where p.slug = 'hikvision-nvr-8ch'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hikvision 8-Channel NVR with 1TB', 1 from products p
  where p.slug = 'hikvision-nvr-8ch'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', '8GB DDR4 Laptop RAM Module', 0 from products p
  where p.slug = 'laptop-ram-8gb-ddr4'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', '8GB DDR4 Laptop RAM Module', 1 from products p
  where p.slug = 'laptop-ram-8gb-ddr4'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'MikroTik CRS326-24G Cloud Router Switch', 0 from products p
  where p.slug = 'mikrotik-crs326-24g'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'MikroTik CRS326-24G Cloud Router Switch', 1 from products p
  where p.slug = 'mikrotik-crs326-24g'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'MikroTik hAP ac³ Dual-Band Router', 0 from products p
  where p.slug = 'mikrotik-hap-ac3'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'MikroTik hAP ac³ Dual-Band Router', 1 from products p
  where p.slug = 'mikrotik-hap-ac3'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'MikroTik RB4011iGS+RM Router', 0 from products p
  where p.slug = 'mikrotik-rb4011igs'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'MikroTik RB4011iGS+RM Router', 1 from products p
  where p.slug = 'mikrotik-rb4011igs'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'TP-Link EAP610 AX1800 Access Point', 0 from products p
  where p.slug = 'tplink-eap610'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'TP-Link EAP610 AX1800 Access Point', 1 from products p
  where p.slug = 'tplink-eap610'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Ubiquiti UniFi U6+ Access Point', 0 from products p
  where p.slug = 'ubiquiti-u6-plus'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into product_images (product_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Ubiquiti UniFi U6+ Access Point', 1 from products p
  where p.slug = 'ubiquiti-u6-plus'
    and not exists (select 1 from product_images x where x.product_id = p.id and x.url = 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');

  -- Services
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Networking & WiFi Installation', 'networking-wifi-installation', 'Structured cabling, routing and wireless coverage designed for your building · not a generic template.', 'We design and install local area networks that stay reliable as your business grows. That includes structured cabling, rack builds, switch configuration, VLAN segregation and wireless coverage planning.

  Every deployment starts with a walkthrough and ends with documentation: labelled ports, an IP plan and admin credentials handed over to you. No mystery configurations.', 'network', 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Coverage verified with site survey","Tidy, labelled structured cabling","Guest isolation and bandwidth rules","Documented IP plan"]'::jsonb, '["Site survey and heat map","Rack and cable installation","Router/firewall configuration","Handover documentation","30 day snag support"]'::jsonb, 450000, 4500000, true, true, 0)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('MikroTik Configuration & Hotspot Systems', 'mikrotik-configuration-hotspot-systems', 'Voucher based hotspots, bandwidth queues and secure RouterOS configurations for hotels, schools and ISPs.', 'MikroTik is powerful · and easy to get wrong. We configure RouterOS for real world reliability: hotspot authentication, voucher generation, bandwidth control, firewall rules and safe remote access.

  We leave you with a backup of the working configuration and a plain language guide for day to day management.', 'network', 'https://images.pexels.com/photos/28348054/pexels-photo-28348054.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Voucher or user manager authentication","Fair bandwidth allocation per user","Secure remote administration","Backup of working configuration"]'::jsonb, '["RouterOS hardening","Hotspot + walled garden setup","Voucher printing templates","Bandwidth queue rules","Configuration backup"]'::jsonb, 600000, 6000000, true, true, 1)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('CCTV & Security Camera Installation', 'cctv-security-camera-installation', 'IP surveillance with clean cabling, useful fields of view and remote access that actually works.', 'A camera system is only useful if it captures the right thing at the right quality. We plan coverage first, then install IP cameras, NVRs and storage sized to your retention requirements.

  Remote access is configured securely so owners and managers can review footage without exposing the network.', 'network', 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Camera positions chosen for evidence value","Remote viewing on phone and desktop","Correct storage sizing for retention","Neat external cabling"]'::jsonb, '["Security needs assessment","Camera and NVR installation","Mobile app configuration","Storage and retention setup","Operator walkthrough"]'::jsonb, 750000, 12000000, true, true, 2)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Computer Repair & Maintenance', 'computer-repair-maintenance', 'Diagnostics, repairs and preventive maintenance for desktops, laptops and office fleets.', 'From slow machines to failed drives, we diagnose the actual cause before recommending work. Repairs include hardware replacement, operating system recovery, virus removal and upgrade advice.

  Offices benefit from scheduled maintenance that catches failing hardware and storage limits before they cause downtime.', 'network', 'https://images.pexels.com/photos/10558599/pexels-photo-10558599.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Clear diagnosis before any work","Genuine or verified parts only","Data safety as the priority","Preventive maintenance plans"]'::jsonb, '["Diagnostic report","Repair or upgrade","Data backup where possible","Performance tune up","90 day workmanship warranty"]'::jsonb, 80000, 600000, true, true, 3)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Hardware & Software Troubleshooting', 'hardware-software-troubleshooting', 'On site or remote resolution for the issues that stop work · with root cause notes.', 'Not every problem needs a new machine. We troubleshoot boot failures, driver conflicts, network faults, printer issues and software errors · then explain what happened so it can be prevented.

  Maintenance clients receive priority response during business hours.', 'network', 'https://images.pexels.com/photos/38264265/pexels-photo-38264265.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Fast triage by phone or WhatsApp","Remote support where possible","Root cause documented","Clear escalation path"]'::jsonb, '["Fault triage","On site or remote diagnosis","Fix and verification","Written summary of cause","Prevention advice"]'::jsonb, 100000, 750000, false, true, 4)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Website Design & Development', 'website-design-development', 'Fast, accessible, SEO ready websites built on modern frameworks with content you control.', 'We design and build websites that load quickly, rank sensibly and are easy for your team to update. Our stack is Next.js, TypeScript and Tailwind, deployed on Vercel with a managed database.

  Every build ships with metadata, structured data, an XML sitemap and a short training session so the site stays useful long after launch.', 'network', 'https://images.pexels.com/photos/6424590/pexels-photo-6424590.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Mobile first responsive build","Content editable without a developer","Technical SEO foundations","Measured performance budget"]'::jsonb, '["Discovery and sitemap","UI design system","Next.js build and deployment","Analytics and search console setup","Owner training"]'::jsonb, 1800000, 8000000, true, true, 5)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Software Development', 'software-development', 'Custom business systems · POS, inventory, school management and internal dashboards.', 'Off the shelf tools often force your team into someone else''s process. We build focused systems: point of sale, stock control, school records, quoting tools and internal dashboards.

  Our applications use a modern TypeScript stack with PostgreSQL, role based permissions and audit history, so your data stays trustworthy.', 'network', 'https://images.pexels.com/photos/34803969/pexels-photo-34803969.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Built around your real workflow","Role based access control","Data you can export","Maintainable TypeScript codebase"]'::jsonb, '["Requirements workshops","Data model and architecture","Web application build","Testing and training","Deployment and handover"]'::jsonb, 2500000, 25000000, true, true, 6)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Database Design & Management', 'database-design-management', 'Schema design, migrations, backups and performance tuning for PostgreSQL and MySQL.', 'Good databases outlive applications. We design schemas with clear relationships, constraints and indexes · then set up backup and restore procedures that are actually tested.

  Existing systems are reviewed for missing constraints, slow queries and unsafe backup practices.', 'network', 'https://images.pexels.com/photos/17489157/pexels-photo-17489157.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Normalised, documented schema","Repeatable migrations","Automated backups","Index and query tuning"]'::jsonb, '["Data model diagrams","Schema and constraints","Migration history","Backup and restore runbook","Performance report"]'::jsonb, 500000, 4000000, false, true, 7)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('Graphics Design & Branding', 'graphics-design-branding', 'Logos, identity systems and print ready collateral that stay consistent everywhere.', 'Identity work that respects the practical requirements of signage, uniforms, social media and print. You receive organised source files and a short guide to keep everything consistent.

  We can extend an existing identity without distorting it · or build a new one from the strategy up.', 'network', 'https://images.pexels.com/photos/943096/pexels-photo-943096.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Consistent visual identity","Print and digital ready files","Brand usage guidelines","Social media templates"]'::jsonb, '["Brand discovery","Logo system","Colour and typography rules","Stationery and signage artwork","Source files handover"]'::jsonb, 350000, 2500000, false, true, 8)
  on conflict (slug) do nothing;
  insert into services (title, slug, excerpt, description, icon, image_url, benefits, deliverables, starting_price, price_max, is_featured, is_published, sort_order)
  values ('IT Consultation & Technical Support', 'it-consultation-technical-support', 'Independent advice, audits and retained support for organisations without in house IT.', 'We act as your technical advisor: auditing existing systems, identifying risks, reviewing vendor quotations and helping you plan a realistic technology budget.

  Support retainers include defined response times, scheduled maintenance and monthly reporting.', 'network', 'https://images.pexels.com/photos/9242898/pexels-photo-9242898.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', '["Vendor neutral recommendations","Documented infrastructure audit","Budget and roadmap planning","Priority support options"]'::jsonb, '["Infrastructure audit","Risk register","Prioritised recommendations","Procurement guidance","Optional support retainer"]'::jsonb, 250000, 3000000, false, true, 9)
  on conflict (slug) do nothing;

  -- Portfolio projects
  insert into projects (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
  values ('Hotel Wi Fi & Voucher Hotspot Network', 'hotel-hotspot-network', 'A 14 access point network with voucher billing for guests and private staff SSIDs.', 'A 14 access point network with voucher billing for guests and private staff SSIDs.

  We surveyed both wings, separated guest and staff traffic into VLANs and installed ceiling access points on a staged schedule.

  MikroTik hotspot vouchers were issued at reception with printed templates for 24 hour and weekly access. The result: measurable coverage in every room and a new revenue line.', 'Networking', 'Boutique hotel, Kampala', 'Kololo, Kampala', '["MikroTik RB4011","UniFi U6+","VLAN","RouterOS hotspot"]'::jsonb, 'Guests experienced dead zones across two wings, and the network had no way to monetise WiFi. Existing cabling was unlabelled and shared with the front office.

  The hotel needed zero downtime during the changeover.', 'We surveyed both wings, separated guest and staff traffic into VLANs and installed ceiling access points on a staged schedule.

  MikroTik hotspot vouchers were issued at reception with printed templates for 24 hour and weekly access. The result: measurable coverage in every room and a new revenue line.', '2025-11-14'::date, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', true, true, 0)
  on conflict (slug) do nothing;
  insert into projects (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
  values ('School Campus CCTV Rollout', 'school-cctv-rollout', '24 camera IP surveillance with 30 day retention and controlled staff access.', '24 camera IP surveillance with 30 day retention and controlled staff access.

  Camera positions were chosen with the administration for evidentiary value, not just coverage counts. Two NVRs retained 30 days of footage, backed by a UPS on the network rack.

  Only the head teacher and security lead received remote access, issued with individual accounts.', 'Security', 'Secondary school', 'Wakiso', '["Hikvision ColorVu","8 ch NVR ×2","PoE switches","UPS backup"]'::jsonb, 'The school had repeated incidents at gates and walkways with no usable footage. Power interruptions also disabled earlier cameras.', 'Camera positions were chosen with the administration for evidentiary value, not just coverage counts. Two NVRs retained 30 days of footage, backed by a UPS on the network rack.

  Only the head teacher and security lead received remote access, issued with individual accounts.', '2026-01-22'::date, 'https://images.pexels.com/photos/38143085/pexels-photo-38143085.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', true, true, 1)
  on conflict (slug) do nothing;
  insert into projects (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
  values ('Retail POS & Inventory Platform', 'retail-pos-inventory', 'A custom point of sale and stock platform unifying three shops with live stock balances.', 'A custom point of sale and stock platform unifying three shops with live stock balances.

  We built a web POS with barcode capture, branch dashboards, till reconciliation and transfer tracking. Every sale writes an immutable line item record.

  Month end reporting now takes minutes, and branch managers see live stock without phoning each other.', 'Software', 'Retail chain, 3 branches', 'Kampala & Entebbe', '["Next.js","PostgreSQL","Drizzle ORM","Role based access","Vercel"]'::jsonb, 'Sales were recorded in notebooks and a spreadsheet per branch. Stock transfers were untraceable and month end reconciliation took days.', 'We built a web POS with barcode capture, branch dashboards, till reconciliation and transfer tracking. Every sale writes an immutable line item record.

  Month end reporting now takes minutes, and branch managers see live stock without phoning each other.', '2025-09-03'::date, 'https://images.pexels.com/photos/34803969/pexels-photo-34803969.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', true, true, 2)
  on conflict (slug) do nothing;
  insert into projects (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
  values ('Clinic Network Rebuild & Server Room', 'clinic-network-rebuild', 'Rack rebuild, patient records segregation and backup schedule for a busy clinic.', 'Rack rebuild, patient records segregation and backup schedule for a busy clinic.

  We rebuilt the rack with labelled patching, separated clinical systems from guest WiFi and configured nightly encrypted backups with tested restore steps.

  The clinic passed its information handling review without additional work.', 'Networking', 'Private clinic', 'Ntinda, Kampala', '["MikroTik","VLAN segmentation","UPS","Windows Server"]'::jsonb, 'Reception, laboratory and records shared a single flat network. Backups were copied manually to an external drive.', 'We rebuilt the rack with labelled patching, separated clinical systems from guest WiFi and configured nightly encrypted backups with tested restore steps.

  The clinic passed its information handling review without additional work.', '2025-06-18'::date, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', false, true, 3)
  on conflict (slug) do nothing;
  insert into projects (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
  values ('Café Wi Fi & Brand Identity Refresh', 'cafe-wifi-brand', 'Guest WiFi with a branded captive portal, plus menus, signage and social templates.', 'Guest WiFi with a branded captive portal, plus menus, signage and social templates.

  We installed a compact MikroTik based hotspot with a branded login page, then designed menus, signage and social templates from one flexible identity system.

  Owners can print new menus themselves without design assistance.', 'Branding', 'Independent café', 'Kampala', '["MikroTik hotspot","Captive portal","Illustrator","Brand guidelines"]'::jsonb, 'The café wanted reliable guest WiFi and a visual identity that worked on a small signage budget.', 'We installed a compact MikroTik based hotspot with a branded login page, then designed menus, signage and social templates from one flexible identity system.

  Owners can print new menus themselves without design assistance.', '2025-04-02'::date, 'https://images.pexels.com/photos/943096/pexels-photo-943096.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', false, true, 4)
  on conflict (slug) do nothing;
  insert into projects (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
  values ('ISP Hotspot Billing & Bandwidth Control', 'isp-hotspot-billing', 'RouterOS hotspot billing, fair use queues and monitoring for a growing wireless ISP.', 'RouterOS hotspot billing, fair use queues and monitoring for a growing wireless ISP.

  We redesigned the network into subscriber VLANs, implemented User Manager billing profiles and fair use queues, and added monitoring dashboards with alerting.

  Disputes dropped because usage data became transparent to both sides.', 'Networking', 'Community ISP', 'Mbarara', '["MikroTik CCR","User Manager","Bandwidth queues","SNMP monitoring"]'::jsonb, 'The ISP''s subscriber base had outgrown a flat network: no usage controls, frequent disputes and no visibility into link performance.', 'We redesigned the network into subscriber VLANs, implemented User Manager billing profiles and fair use queues, and added monitoring dashboards with alerting.

  Disputes dropped because usage data became transparent to both sides.', '2026-02-09'::date, 'https://images.pexels.com/photos/1148820/pexels-photo-1148820.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=800', false, true, 5)
  on conflict (slug) do nothing;

  -- Project galleries
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Café Wi-Fi & Brand Identity Refresh', 0 from projects p
  where p.slug = 'cafe-wifi-brand'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Café Wi-Fi & Brand Identity Refresh', 1 from projects p
  where p.slug = 'cafe-wifi-brand'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Café Wi-Fi & Brand Identity Refresh', 2 from projects p
  where p.slug = 'cafe-wifi-brand'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Clinic Network Rebuild & Server Room', 0 from projects p
  where p.slug = 'clinic-network-rebuild'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Clinic Network Rebuild & Server Room', 1 from projects p
  where p.slug = 'clinic-network-rebuild'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Clinic Network Rebuild & Server Room', 2 from projects p
  where p.slug = 'clinic-network-rebuild'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hotel Wi-Fi & Voucher Hotspot Network', 0 from projects p
  where p.slug = 'hotel-hotspot-network'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hotel Wi-Fi & Voucher Hotspot Network', 1 from projects p
  where p.slug = 'hotel-hotspot-network'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Hotel Wi-Fi & Voucher Hotspot Network', 2 from projects p
  where p.slug = 'hotel-hotspot-network'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'ISP Hotspot Billing & Bandwidth Control', 0 from projects p
  where p.slug = 'isp-hotspot-billing'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'ISP Hotspot Billing & Bandwidth Control', 1 from projects p
  where p.slug = 'isp-hotspot-billing'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'ISP Hotspot Billing & Bandwidth Control', 2 from projects p
  where p.slug = 'isp-hotspot-billing'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Retail POS & Inventory Platform', 0 from projects p
  where p.slug = 'retail-pos-inventory'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Retail POS & Inventory Platform', 1 from projects p
  where p.slug = 'retail-pos-inventory'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'Retail POS & Inventory Platform', 2 from projects p
  where p.slug = 'retail-pos-inventory'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'School Campus CCTV Rollout', 0 from projects p
  where p.slug = 'school-cctv-rollout'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/5050305/pexels-photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'School Campus CCTV Rollout', 1 from projects p
  where p.slug = 'school-cctv-rollout'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/37730212/pexels-photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');
  insert into project_images (project_id, url, alt, sort_order)
  select id, 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750', 'School Campus CCTV Rollout', 2 from projects p
  where p.slug = 'school-cctv-rollout'
    and not exists (select 1 from project_images x where x.project_id = p.id and x.url = 'https://images.pexels.com/photos/2881227/pexels-photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=750');

  -- Project to service links
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'hotel-hotspot-network' and s.slug = 'networking-wifi-installation'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'hotel-hotspot-network' and s.slug = 'mikrotik-configuration-hotspot-systems'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'school-cctv-rollout' and s.slug = 'cctv-security-camera-installation'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'school-cctv-rollout' and s.slug = 'networking-wifi-installation'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'retail-pos-inventory' and s.slug = 'software-development'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'retail-pos-inventory' and s.slug = 'database-design-management'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'clinic-network-rebuild' and s.slug = 'networking-wifi-installation'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'clinic-network-rebuild' and s.slug = 'mikrotik-configuration-hotspot-systems'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'cafe-wifi-brand' and s.slug = 'graphics-design-branding'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'cafe-wifi-brand' and s.slug = 'website-design-development'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'isp-hotspot-billing' and s.slug = 'networking-wifi-installation'
  on conflict do nothing;
  insert into project_services (project_id, service_id)
  select p.id, s.id from projects p, services s
  where p.slug = 'isp-hotspot-billing' and s.slug = 'mikrotik-configuration-hotspot-systems'
  on conflict do nothing;

  -- Testimonials
  insert into testimonials (name, role, quote, rating, avatar_url, is_published, sort_order)
  select 'Aisha N.', 'Hotel General Manager', 'Guests stopped complaining about Wi Fi within a week. The voucher system even became a small revenue line for us · and the documentation made training reception simple.', 5, '', true, 0
  where not exists (select 1 from testimonials x where x.name = 'Aisha N.');
  insert into testimonials (name, role, quote, rating, avatar_url, is_published, sort_order)
  select 'Robert K.', 'School Administrator', 'The CCTV installation was tidy and done during holidays so no lessons were disrupted. Being able to review incidents from my phone has changed how we handle security.', 5, '', true, 1
  where not exists (select 1 from testimonials x where x.name = 'Robert K.');
  insert into testimonials (name, role, quote, rating, avatar_url, is_published, sort_order)
  select 'Patricia M.', 'Retail Operations Lead', 'Our three branches finally see the same stock numbers. Month end used to take three days; now it is under an hour. Clear communication throughout the build.', 5, '', true, 2
  where not exists (select 1 from testimonials x where x.name = 'Patricia M.');
  insert into testimonials (name, role, quote, rating, avatar_url, is_published, sort_order)
  select 'Brian T.', 'IT Officer', 'DanielsMrP rebuilt our rack and network segmentation with proper labelling. When we later added cameras, the network was already ready for it.', 5, '', true, 3
  where not exists (select 1 from testimonials x where x.name = 'Brian T.');

  -- FAQ answers (also power the chat assistant)
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'How much do your services cost?', 'Every job is quoted after we understand the scope, because a two room office and a three floor hotel need very different kit. Guide prices are published on each service page, and the quotation is fixed in UGX before work starts.', 'Pricing', 'price, cost, charge, quote, quotation, fee, budget', true, true, true, 0
  where not exists (select 1 from faqs x where x.question = 'How much do your services cost?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'Do you install CCTV and networking outside Kampala?', 'Yes. We work across Uganda. For sites outside Kampala we agree travel and accommodation upfront in the quotation, so there are no surprises on the invoice.', 'Services', 'cctv, camera, network, wifi, upcountry, location, travel, install', true, true, true, 1
  where not exists (select 1 from faqs x where x.question = 'Do you install CCTV and networking outside Kampala?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'How do I place an order and pay?', 'Add items to the cart and check out, or send the order straight to WhatsApp. After you place the order we confirm stock, then you pay by mobile money or bank transfer and upload a screenshot of the payment so we can verify it before dispatch.', 'Store', 'order, buy, checkout, payment, pay, momo, airtel, bank, screenshot, cart', true, true, true, 2
  where not exists (select 1 from faqs x where x.question = 'How do I place an order and pay?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'How long does delivery take?', 'Items in stock are usually dispatched within one working day in Kampala. Upcountry deliveries go by courier and typically arrive in two to four days. Installation is scheduled separately.', 'Store', 'delivery, shipping, dispatch, courier, how long, arrive', true, true, true, 3
  where not exists (select 1 from faqs x where x.question = 'How long does delivery take?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'Do you offer training or online studies?', 'Yes. We run small intakes in networking, CCTV, web development, graphics design and IT support, online and on site. Start dates, fees and registration are published on the training page.', 'Training', 'training, course, class, learn, study, online, registration, student', true, true, true, 4
  where not exists (select 1 from faqs x where x.question = 'Do you offer training or online studies?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'Is there a warranty on installations?', 'Workmanship is covered for 90 days, and equipment carries the manufacturer warranty. If something we installed misbehaves, contact us and we will return to put it right.', 'Support', 'warranty, guarantee, support, fix, after sales, repair', false, true, true, 5
  where not exists (select 1 from faqs x where x.question = 'Is there a warranty on installations?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'Can you maintain our network after installation?', 'Yes. Maintenance plans include scheduled checks, priority remote support and monthly reporting. We can also take over networks built by someone else after an audit.', 'Support', 'maintenance, support, contract, retain, monitoring, network', false, true, true, 6
  where not exists (select 1 from faqs x where x.question = 'Can you maintain our network after installation?');
  insert into faqs (question, answer, category, keywords, show_on_home, use_in_chatbot, is_published, sort_order)
  select 'Do you build websites and business systems?', 'We build fast, mobile first websites and custom systems such as point of sale, stock control and school records, using Next.js, TypeScript and PostgreSQL. You get training and documentation at handover.', 'Services', 'website, web, software, system, pos, database, app', true, true, true, 7
  where not exists (select 1 from faqs x where x.question = 'Do you build websites and business systems?');

  -- Terms and conditions
  insert into terms_sections (title, body, sort_order, is_published)
  select 'About these terms', 'These terms apply to quotations, installations, equipment sales and training provided by DanielsMrP Tech Knowledge. By placing an order or accepting a quotation you agree to them.
  If anything here is unclear, ask us before you commit and we will explain it in writing.', 0, true
  where not exists (select 1 from terms_sections x where x.title = 'About these terms');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Quotations and pricing', 'Quotations are valid for 14 days and are based on the scope agreed during the survey or conversation.
  Prices are quoted in the currency shown on the website. Work outside the agreed scope is quoted separately before it starts. We do not add hidden charges after the fact.', 1, true
  where not exists (select 1 from terms_sections x where x.title = 'Quotations and pricing');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Orders, stock and payment', 'Orders are confirmed once we verify stock. Occasionally an item sells out between your order and confirmation; we will offer an alternative or a refund.
  Accepted methods are listed at checkout. Where a screenshot is requested, payment is considered received only after we verify it against our mobile money or bank statement. Never share your PIN with anyone.', 2, true
  where not exists (select 1 from terms_sections x where x.title = 'Orders, stock and payment');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Delivery and collection', 'In stock items are usually dispatched within one working day in Kampala. Upcountry deliveries go by courier and typically take two to four days.
  Risk passes to you on delivery. Please inspect packaging on arrival and report damage within 48 hours.', 3, true
  where not exists (select 1 from terms_sections x where x.title = 'Delivery and collection');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Installation and site access', 'Installation dates are agreed in advance. You agree to provide safe site access, power and, where relevant, permission from the building owner.
  We work tidily and aim for zero downtime, but some interruptions may be unavoidable during cutover. We will agree these windows with you beforehand.', 4, true
  where not exists (select 1 from terms_sections x where x.title = 'Installation and site access');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Warranty and support', 'Our workmanship is covered for 90 days from handover. Equipment carries the manufacturer warranty, and we will help you raise claims.
  Consumables, accidental damage, power surges and work altered by others are not covered. Maintenance plans extend support beyond the warranty period.', 5, true
  where not exists (select 1 from terms_sections x where x.title = 'Warranty and support');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Training and online studies', 'A seat is reserved once payment is confirmed. Fees cover tuition and materials listed on the course page.
  Cancel more than seven days before the start for a full refund, or transfer to the next intake. Recordings and materials are licensed to you personally and must not be redistributed.', 6, true
  where not exists (select 1 from terms_sections x where x.title = 'Training and online studies');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Returns and refunds', 'Unused equipment in original packaging may be returned within seven days, subject to a restocking charge for special order items.
  Custom software work, installed cabling and completed training are not refundable once delivered. Approved refunds are paid back by the original method.', 7, true
  where not exists (select 1 from terms_sections x where x.title = 'Returns and refunds');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Privacy and your data', 'We collect only what we need to quote, deliver and support your work: names, contact details, delivery addresses and order history.
  We never sell your data and never ask for mobile money PINs or card details. Payment screenshots are stored privately for verification and deleted on request after the retention period. Request access or deletion by emailing us.', 8, true
  where not exists (select 1 from terms_sections x where x.title = 'Privacy and your data');
  insert into terms_sections (title, body, sort_order, is_published)
  select 'Changes to these terms', 'We may update these terms as our services change. The version published here at the time of your order applies to that order.
  Material changes are announced on this page before they take effect.', 9, true
  where not exists (select 1 from terms_sections x where x.title = 'Changes to these terms');

  -- Training intakes
  insert into training_courses (title, slug, summary, description, mode, level, duration, starts_on, schedule, fee, seats, image_url, highlights, is_registration_open, is_published, sort_order)
  values ('Web development with Next.js', 'web-development-nextjs', 'Build and deploy real business websites. HTML, CSS, React and Next.js with a live project.', 'A hands on cohort that takes you from markup to a deployed application. Each learner ships a small business site and learns the workflow professionals use.', 'online', 'Beginner', '8 weeks, 2 evenings a week', '2026-12-12'::date, 'Tue & Thu, 6:30pm to 8:30pm EAT', 450000, 12, 'https://images.pexels.com/photos/6424590/pexels-photo-6424590.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=600', '["HTML, CSS and responsive layout","React components and state","Next.js routing and data","Deploying to a live domain"]'::jsonb, true, true, 0)
  on conflict (slug) do nothing;
  insert into training_courses (title, slug, summary, description, mode, level, duration, starts_on, schedule, fee, seats, image_url, highlights, is_registration_open, is_published, sort_order)
  values ('Graphics design and brand identity', 'graphics-design-brand-identity', 'Design logos, menus, flyers and social posts that stay consistent across print and screen.', 'Learn the practical side of design: grids, colour, typography and preparing files for real printers and sign makers.', 'hybrid', 'Beginner', '6 weeks', '2026-12-19'::date, 'Saturdays, 9:00am to 1:00pm', 320000, 15, 'https://images.pexels.com/photos/943096/pexels-photo-943096.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=600', '["Logo and identity systems","Posters, menus and signage","Print ready file preparation","Social media templates"]'::jsonb, true, true, 1)
  on conflict (slug) do nothing;
  insert into training_courses (title, slug, summary, description, mode, level, duration, starts_on, schedule, fee, seats, image_url, highlights, is_registration_open, is_published, sort_order)
  values ('CCTV installation and IP surveillance', 'cctv-installation-ip-surveillance', 'Plan coverage, install IP cameras, configure recording and set up safe remote viewing.', 'A practical class for electricians, security staff and anyone moving into surveillance work.', 'physical', 'Intermediate', '4 weeks', '2026-12-26'::date, 'Tue & Sat, 5:00pm to 7:30pm', 380000, 10, 'https://images.pexels.com/photos/5966513/pexels-photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=600', '["Camera selection and placement","NVR setup and storage sizing","Mobile viewing and security","Troubleshooting cabling"]'::jsonb, false, true, 2)
  on conflict (slug) do nothing;

  -- Site settings edited by the owner in the control room
  insert into site_settings (key, value) values ('about', '{"hobbies":[{"icon":"training","label":"Training"},{"icon":"reading","label":"Reading"},{"icon":"tinkering","label":"Tinkering"},{"icon":"community","label":"Community"}],"infoSkills":[{"label":"Network engineering","value":94},{"label":"CCTV & security systems","value":88},{"label":"Web development","value":90},{"label":"Database design","value":82},{"label":"Graphics & branding","value":76}]}'::jsonb)
  on conflict (key) do nothing;
  insert into site_settings (key, value) values ('chatbot', '{"enabled":true}'::jsonb)
  on conflict (key) do nothing;
  insert into site_settings (key, value) values ('theme', '{"template":"midnight","defaultMode":"dark"}'::jsonb)
  on conflict (key) do nothing;
end;
$$;

comment on function dmp_ensure_default_data() is
  'Inserts the DanielsMrP default catalogue and content when missing. Never overwrites owner edits.';

-- run it now, and expose it for later (e.g. after a restore)
select dmp_ensure_default_data();

-- ---------------------------------------------------------------------------
-- 2. Row Level Security
-- ---------------------------------------------------------------------------

alter table profiles enable row level security;
drop policy if exists "profiles_service_role_all" on profiles;
create policy "profiles_service_role_all" on profiles
  for all to service_role using (true) with check (true);

alter table admin_sessions enable row level security;
drop policy if exists "admin_sessions_service_role_all" on admin_sessions;
create policy "admin_sessions_service_role_all" on admin_sessions
  for all to service_role using (true) with check (true);

alter table categories enable row level security;
drop policy if exists "categories_service_role_all" on categories;
create policy "categories_service_role_all" on categories
  for all to service_role using (true) with check (true);
drop policy if exists "categories_public_read" on categories;
create policy "categories_public_read" on categories
  for select to anon, authenticated using (is_active = true);

alter table products enable row level security;
drop policy if exists "products_service_role_all" on products;
create policy "products_service_role_all" on products
  for all to service_role using (true) with check (true);
drop policy if exists "products_public_read" on products;
create policy "products_public_read" on products
  for select to anon, authenticated using (is_published = true);

alter table product_images enable row level security;
drop policy if exists "product_images_service_role_all" on product_images;
create policy "product_images_service_role_all" on product_images
  for all to service_role using (true) with check (true);
drop policy if exists "product_images_public_read" on product_images;
create policy "product_images_public_read" on product_images
  for select to anon, authenticated using (exists (select 1 from products p where p.id = product_images.product_id and p.is_published));

alter table services enable row level security;
drop policy if exists "services_service_role_all" on services;
create policy "services_service_role_all" on services
  for all to service_role using (true) with check (true);
drop policy if exists "services_public_read" on services;
create policy "services_public_read" on services
  for select to anon, authenticated using (is_published = true);

alter table service_requests enable row level security;
drop policy if exists "service_requests_service_role_all" on service_requests;
create policy "service_requests_service_role_all" on service_requests
  for all to service_role using (true) with check (true);

alter table projects enable row level security;
drop policy if exists "projects_service_role_all" on projects;
create policy "projects_service_role_all" on projects
  for all to service_role using (true) with check (true);
drop policy if exists "projects_public_read" on projects;
create policy "projects_public_read" on projects
  for select to anon, authenticated using (is_published = true);

alter table project_images enable row level security;
drop policy if exists "project_images_service_role_all" on project_images;
create policy "project_images_service_role_all" on project_images
  for all to service_role using (true) with check (true);
drop policy if exists "project_images_public_read" on project_images;
create policy "project_images_public_read" on project_images
  for select to anon, authenticated using (exists (select 1 from projects p where p.id = project_images.project_id and p.is_published));

alter table project_services enable row level security;
drop policy if exists "project_services_service_role_all" on project_services;
create policy "project_services_service_role_all" on project_services
  for all to service_role using (true) with check (true);

alter table customers enable row level security;
drop policy if exists "customers_service_role_all" on customers;
create policy "customers_service_role_all" on customers
  for all to service_role using (true) with check (true);

alter table orders enable row level security;
drop policy if exists "orders_service_role_all" on orders;
create policy "orders_service_role_all" on orders
  for all to service_role using (true) with check (true);

alter table order_items enable row level security;
drop policy if exists "order_items_service_role_all" on order_items;
create policy "order_items_service_role_all" on order_items
  for all to service_role using (true) with check (true);

alter table order_status_history enable row level security;
drop policy if exists "order_status_history_service_role_all" on order_status_history;
create policy "order_status_history_service_role_all" on order_status_history
  for all to service_role using (true) with check (true);

alter table testimonials enable row level security;
drop policy if exists "testimonials_service_role_all" on testimonials;
create policy "testimonials_service_role_all" on testimonials
  for all to service_role using (true) with check (true);
drop policy if exists "testimonials_public_read" on testimonials;
create policy "testimonials_public_read" on testimonials
  for select to anon, authenticated using (is_published = true);

alter table messages enable row level security;
drop policy if exists "messages_service_role_all" on messages;
create policy "messages_service_role_all" on messages
  for all to service_role using (true) with check (true);

alter table faqs enable row level security;
drop policy if exists "faqs_service_role_all" on faqs;
create policy "faqs_service_role_all" on faqs
  for all to service_role using (true) with check (true);
drop policy if exists "faqs_public_read" on faqs;
create policy "faqs_public_read" on faqs
  for select to anon, authenticated using (is_published = true);

alter table terms_sections enable row level security;
drop policy if exists "terms_sections_service_role_all" on terms_sections;
create policy "terms_sections_service_role_all" on terms_sections
  for all to service_role using (true) with check (true);
drop policy if exists "terms_sections_public_read" on terms_sections;
create policy "terms_sections_public_read" on terms_sections
  for select to anon, authenticated using (is_published = true);

alter table training_courses enable row level security;
drop policy if exists "training_courses_service_role_all" on training_courses;
create policy "training_courses_service_role_all" on training_courses
  for all to service_role using (true) with check (true);
drop policy if exists "training_courses_public_read" on training_courses;
create policy "training_courses_public_read" on training_courses
  for select to anon, authenticated using (is_published = true);

alter table training_registrations enable row level security;
drop policy if exists "training_registrations_service_role_all" on training_registrations;
create policy "training_registrations_service_role_all" on training_registrations
  for all to service_role using (true) with check (true);

alter table subscribers enable row level security;
drop policy if exists "subscribers_service_role_all" on subscribers;
create policy "subscribers_service_role_all" on subscribers
  for all to service_role using (true) with check (true);

alter table site_settings enable row level security;
drop policy if exists "site_settings_service_role_all" on site_settings;
create policy "site_settings_service_role_all" on site_settings
  for all to service_role using (true) with check (true);


-- Private tables (orders, customers, messages, service requests, training
-- registrations, subscribers, profiles, admin sessions) intentionally have no
-- anon policies: only the trusted server role can touch them.

-- ---------------------------------------------------------------------------
-- 3. Media upload buckets (Supabase Storage)
-- ---------------------------------------------------------------------------
do $storage$
declare
  bucket text;
  buckets text[] := array['brand-assets', 'product-images', 'project-images', 'service-images', 'payment-proofs'];
  policy_name text;
begin
  if not exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    raise notice 'Supabase storage schema not found: skipping bucket setup';
    return;
  end if;

  foreach bucket in array buckets loop
    insert into storage.buckets (id, name, public)
    values (bucket, bucket, bucket <> 'payment-proofs')
    on conflict (id) do nothing;

    -- public read for the four marketing buckets only
    if bucket <> 'payment-proofs' then
      policy_name := 'dmp_public_read_' || replace(bucket, '-', '_');
      if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = policy_name) then
        execute format(
          'create policy %I on storage.objects for select to anon, authenticated using (bucket_id = %L)',
          policy_name, bucket
        );
      end if;
    end if;

    -- staff/service role may write every bucket
    policy_name := 'dmp_service_write_' || replace(bucket, '-', '_');
    if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = policy_name) then
      execute format(
        'create policy %I on storage.objects for all to service_role using (bucket_id = %L) with check (bucket_id = %L)',
        policy_name, bucket, bucket
      );
    end if;
  end loop;

  -- payment proofs stay private: only the service role policy above applies
  raise notice 'Media buckets ready: %', array_to_string(buckets, ', ');
end
$storage$;

commit;

-- Verification helpers:
--   select * from dmp_ensure_default_data();
--   select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename;
--   select id, public from storage.buckets order by id;
