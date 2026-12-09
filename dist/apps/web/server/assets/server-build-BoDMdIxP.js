import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration, ServerRouter, UNSAFE_withComponentProps, UNSAFE_withErrorBoundaryProps, data, isRouteErrorResponse, useNavigate } from "react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight, Check, CreditCard, Minus, MousePointer2, Plus, ShieldCheck, ShoppingBag, Trash2, UserRound } from "lucide-react";
import { a as logger, i as rateLimitHeaders, n as clientIdentifier, r as consumeRateLimit } from "./rate-limit.server-CBw0EuCw.js";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
// src/entry.server.tsx
var entry_server_exports = /* @__PURE__ */ __exportAll({
	default: () => handleRequest,
	streamTimeout: () => streamTimeout
});
var streamTimeout = 5e3;
function appendComponentStack(error, errorInfo) {
	const componentStack = errorInfo?.componentStack;
	if (!(error instanceof Error) || !componentStack || error.stack?.includes(componentStack)) return;
	const separator = componentStack.startsWith("\n") ? "" : "\n";
	try {
		error.stack = `${error.stack ?? `${error.name}: ${error.message}`}${separator}${componentStack}`;
	} catch {}
}
function handleRequest(request, responseStatusCode, responseHeaders, routerContext, loadContext) {
	if (request.method.toUpperCase() === "HEAD") return new Response(null, {
		status: responseStatusCode,
		headers: responseHeaders
	});
	return new Promise((resolve, reject) => {
		let shellRendered = false;
		const userAgent = request.headers.get("user-agent");
		const readyOption = userAgent && isbot(userAgent) || routerContext.isSpaMode ? "onAllReady" : "onShellReady";
		let timeoutId = setTimeout(() => abort(), 6e3);
		const { pipe, abort } = renderToPipeableStream(/* @__PURE__ */ jsx(ServerRouter, {
			context: routerContext,
			url: request.url
		}), {
			[readyOption]() {
				shellRendered = true;
				const body = new PassThrough({ final(callback) {
					clearTimeout(timeoutId);
					timeoutId = void 0;
					callback();
				} });
				const stream = createReadableStreamFromReadable(body);
				responseHeaders.set("Content-Type", "text/html");
				pipe(body);
				resolve(new Response(stream, {
					headers: responseHeaders,
					status: responseStatusCode
				}));
			},
			onShellError(error) {
				reject(error);
			},
			onError(error, errorInfo) {
				appendComponentStack(error, errorInfo);
				responseStatusCode = 500;
				if (shellRendered) console.error(error);
			}
		});
	});
}
// src/index.css?url
var src_default = "/assets/index-CbAidQVI.css";
// src/lib/site-origin.server.ts
var LOCAL_HOSTNAMES = /* @__PURE__ */ new Set([
	"localhost",
	"127.0.0.1",
	"0.0.0.0",
	"[::1]"
]);
/**
* The public origin of this site, e.g. `https://example.com`. Use it for
* absolute URLs that leave the app — sitemap `<loc>`, canonical links, `og:url`.
*
* The scheme comes from the hostname because the request cannot report it: TLS
* terminates at the proxy, so `request.url` and `X-Forwarded-Proto` both say
* `http` even for a visitor who arrived over HTTPS. Trusting either publishes
* `http://` URLs that only redirect, which search engines index as a second,
* duplicate site. Every host this app is reachable on serves HTTPS except a
* local `npm run start`, which is where the `curl` checks in the SEO skill run.
*
* `Host` carries the public domain, and only the origin is read, so the `.data`
* suffix React Router adds to `request.url` on client navigations does not
* matter.
*/
var siteOrigin = (request) => {
	const { host, hostname } = new URL(request.url);
	return `${LOCAL_HOSTNAMES.has(hostname) ? "http" : "https"}://${host}`;
};
// src/horizons-preview-scripts.tsx
var webMcpModules = /* #__PURE__ */ Object.assign({ "./horizons-webmcp.ts": () => import("./horizons-webmcp-vf3tkDe5.js") });
var hasWebMcp = () => [document, navigator].some((host) => typeof host.modelContext?.registerTool === "function");
function HorizonsPreviewScripts() {
	useEffect(() => {
		window.__horizonsHydrated = true;
		window.dispatchEvent(new Event("horizons:hydrated"));
		import("./_virtual_horizons-runtime-3t6TOcLk.js");
		if (hasWebMcp()) Object.values(webMcpModules).forEach((load) => {
			load().then(({ registerWebMcpTools }) => registerWebMcpTools()).catch(() => void 0);
		});
	}, []);
	return null;
}
// src/api/ecommerce-api.ts
/**
* Hostinger Online Store client — products, categories, inventory, checkout.
*
* This is the ONLY supported way to talk to the store. Do not call store
* endpoints directly and do not duplicate these exports; the store id and API
* URL below are injected for this specific site.
*
* The store API is public and read-only apart from checkout, so every function
* here is isomorphic: call them from a route `loader` (best for product pages —
* the HTML ships with the products in it) or from the browser (best for
* cart-driven interactions). No API key is involved, so nothing here has to be
* kept server-side.
*
* Money is always in the smallest currency unit (cents). Never divide by 100
* yourself — use `formatCurrency(cents, currencyInfo)` or the pre-formatted
* `price_formatted` / `sale_price_formatted` on a variant, because the number of
* decimal digits is per-currency.
*
* Product URLs are built from `product.url_handle`, never `product.id`: it is the
* merchant's slug when there is one and falls back to the id only when there is
* not, so a product page indexes as `/product/blue-mug` instead of
* `/product/prod_01J...`. Resolve that segment back with `getProductByHandle`,
* which accepts either form.
*
* The merchant also sets a title, meta description, social image and `noindex`
* per product in the store admin. Those arrive resolved as `product.seo` —
* hand it to `seo()` from `@/lib/seo` in the route's `meta` export, or the page
* silently overrides what the merchant asked for.
*
* There is no cart endpoint: the cart is your own client state (persist it in
* localStorage). Checkout only needs `{ variant_id, quantity }` pairs, so store
* variant ids in the cart. `initializeCheckout` returns the checkout URL —
* redirect to it with `window.location.href`; do not build your own payment UI.
*
* Appointments (products whose `type.value` is `"booking"`) are the exception to
* "isomorphic": `getAvailability` and `getTimeSlots` resolve the visitor's time
* zone, so they only make sense in the browser. They also never belong in the
* cart — see their doc comments and the skill's Appointments section.
*
* Donations can let the customer name the amount: a variant with
* `donation.allow_custom_amount` is priced by the buyer, not the merchant. Render
* an amount input, validate it against `donation.min_amount`/`max_amount`, and
* send it as `CheckoutItem.donation_amount` with `quantity: 1` — see the skill's
* Donations section.
*/
var ECOMMERCE_API_URL = "https://api-ecommerce.hostinger.com";
var ECOMMERCE_STORE_ID = "scha_01M97BKA12MZ3NR72ZN8WHHB72";
var DEFAULT_SEARCH_LIMIT = 15;
var MAX_SEARCH_LIMIT = 200;
var MAX_SEARCH_QUERY_LENGTH = 100;
/** Every store product id starts with this, which is how a handle is told from an id. */
var PRODUCT_ID_PREFIX = "prod_";
var META_DESCRIPTION_MAX_LENGTH = 160;
var DOMAIN_CHECKOUT_PATH = "/checkout/";
var DOMAIN_CHECKOUT_MARKER = "data-hostinger-checkout-shell";
var DOMAIN_CHECKOUT_PROBE_TIMEOUT_MS = 1500;
var CONSENT_COOKIE$1 = "cc_cookie";
/**
* Storefront events reported to the merchant's Google Analytics and Meta Pixel.
* Purchases are tracked by the platform after checkout; never report them yourself.
*/
var EcommerceTrackingEvent = {
	ViewItem: "view_item",
	SelectItem: "select_item",
	AddToCart: "add_to_cart",
	RemoveFromCart: "remove_from_cart",
	ViewCart: "view_cart"
};
/**
* The localStorage key the cart lives under. The platform's AI shopping tools read
* and write the same key, so keep it and the line shape below unchanged.
*/
var CART_STORAGE_KEY = "e-commerce-cart";
/** What identifies a cart line: two gifts to one donation variant are two lines. */
var cartLineKey$1 = (line) => line.donationAmountInCents ? `${line.variantId}:${line.donationAmountInCents}` : line.variantId;
/**
* Turns cents into a display string using the currency's own decimals and
* template. Returns an empty string when there is no price (e.g. no sale price).
*
* @example formatCurrency(1099, variant.currency_info) // "€10.99"
*/
var formatCurrency = (priceInCents, currencyInfo) => {
	if (!currencyInfo || priceInCents === null || priceInCents === void 0) return "";
	const { code, symbol, template, decimal_digits } = currencyInfo;
	const currencyDisplay = symbol || code || "€";
	const digits = Number.isInteger(decimal_digits) ? decimal_digits : 2;
	const amount = (priceInCents / Math.pow(10, digits)).toFixed(digits);
	if (template) return template.replace("$1", amount);
	return `${currencyDisplay}${amount}`;
};
/**
* Cents → the bare decimal string structured data expects (`1099` → `"10.99"`),
* with no symbol. Uses the currency's own decimals, so it stays correct for
* zero-decimal currencies like JPY where dividing by 100 would be 100x wrong.
*
* This is for `offers.price` in JSON-LD and similar machine-read values only.
* Anything a visitor reads uses `formatCurrency` or `price_formatted`.
*
* @example toPriceUnits(1099, product.currency_info) // "10.99"
*/
var toPriceUnits = (priceInCents, currencyInfo) => {
	const digits = Number.isInteger(currencyInfo?.decimal_digits) ? currencyInfo?.decimal_digits : 2;
	return (priceInCents / Math.pow(10, digits)).toFixed(digits);
};
var extractVariantOptions = (options) => {
	return (options || []).map((opt) => ({
		id: opt?.id || "",
		option_id: opt?.option_id || "",
		variant_id: opt?.variant_id || "",
		value: opt?.value || ""
	}));
};
var extractProductOptions = (options) => {
	return (options || []).map((opt) => ({
		id: opt?.id || "",
		title: opt?.title || "",
		values: (opt?.values || []).map((val) => ({
			id: val?.id || "",
			option_id: val?.option_id || "",
			variant_id: val?.variant_id || "",
			value: val?.value || ""
		}))
	}));
};
var extractVariants = (variants) => {
	return (variants || []).map((v) => {
		const price_in_cents = v?.prices?.[0]?.amount || 0;
		const sale_price_in_cents = v?.prices?.[0]?.sale_amount || null;
		const currency = v?.prices?.[0]?.currency_code || "eur";
		return {
			id: v?.id || "",
			title: v?.title || "",
			image_url: v?.image_url || null,
			sku: v?.sku || null,
			price_in_cents,
			sale_price_in_cents,
			currency,
			currency_info: v?.prices?.[0]?.currency || null,
			price_formatted: formatCurrency(price_in_cents, v?.prices?.[0]?.currency),
			sale_price_formatted: formatCurrency(sale_price_in_cents, v?.prices?.[0]?.currency),
			manage_inventory: v?.manage_inventory || false,
			weight: v?.weight || null,
			options: extractVariantOptions(v?.options),
			inventory_quantity: v?.inventory_quantity ?? null,
			booking_event: v?.booking_event?.id ? v.booking_event : null,
			donation: v?.donation?.allow_custom_amount ? {
				allow_custom_amount: true,
				min_amount: v.donation.min_amount ?? 0,
				max_amount: v.donation.max_amount ?? null
			} : null
		};
	});
};
var extractImages = (images) => {
	return (images || []).map((img) => ({
		url: img?.url || "",
		order: img?.order || 0,
		type: img?.type || ""
	}));
};
var extractCollections = (collections) => {
	return (collections || []).map((col) => ({
		product_id: col?.product_id || "",
		collection_id: col?.collection_id || "",
		order: col?.order || 0
	}));
};
var extractAdditionalInfo = (additionalInfo) => {
	return (additionalInfo || []).map((info) => ({
		id: info?.id || "",
		order: info?.order || 0,
		title: info?.title || "",
		description: info?.description || ""
	}));
};
var extractCustomFields = (customFields) => {
	return (customFields || []).map((field) => ({
		id: field?.id || "",
		title: field?.title || "",
		is_required: field?.is_required || false
	}));
};
var extractRelatedProducts = (relatedProducts) => {
	return (relatedProducts || []).map((rel) => ({
		id: rel?.id || "",
		section_title: rel?.section_title || "",
		related_type: rel?.related_type || "",
		related_id: rel?.related_id || "",
		position: rel?.position || 0
	}));
};
var extractReviewsAnalytics = (reviewsAnalytics) => {
	if (!reviewsAnalytics) return null;
	return {
		product_id: reviewsAnalytics.product_id || "",
		total_reviews: reviewsAnalytics.total_reviews || 0,
		average_rating: reviewsAnalytics.average_rating || 0,
		rating_1_count: reviewsAnalytics.rating_1_count || 0,
		rating_2_count: reviewsAnalytics.rating_2_count || 0,
		rating_3_count: reviewsAnalytics.rating_3_count || 0,
		rating_4_count: reviewsAnalytics.rating_4_count || 0,
		rating_5_count: reviewsAnalytics.rating_5_count || 0
	};
};
/** A product `description` is HTML, and a meta description has to be plain text. */
var toPlainText = (html) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#0?39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
/** Cuts on a word boundary so a snippet never ends mid-word. */
var truncate = (text, maxLength) => {
	if (text.length <= maxLength) return text;
	const clipped = text.slice(0, maxLength);
	const lastSpace = clipped.lastIndexOf(" ");
	return `${(lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped).replace(/[\s,;:.]+$/, "")}…`;
};
var resolveSeo = (product) => {
	const seoSettings = product.seo_settings;
	const title = product.title || "";
	return {
		title: seoSettings?.title || title,
		description: seoSettings?.description || truncate(toPlainText(product.description || ""), META_DESCRIPTION_MAX_LENGTH),
		image: seoSettings?.ogImagePath || product.thumbnail || "",
		image_alt: seoSettings?.ogImageAlt || title,
		noindex: seoSettings?.noindex ?? false,
		keywords: seoSettings?.keywords ?? []
	};
};
var getLowestPriceVariant = (variants) => variants.reduce((acc, curr) => {
	return (acc.prices?.[0]?.sale_amount || acc.prices?.[0]?.amount || 0) < (curr.prices?.[0]?.sale_amount || curr.prices?.[0]?.amount || 0) ? acc : curr;
});
/** The price a card or listing should show: the cheapest variant, or the first one. */
var getProductPrice = (product) => {
	const allVariants = product.variants || [];
	if (!allVariants.length) return {
		price_in_cents: 0,
		list_price_in_cents: 0,
		currency: "eur",
		currency_info: null
	};
	const pricedVariants = allVariants.filter((v) => !v.donation?.allow_custom_amount);
	const variants = pricedVariants.length ? pricedVariants : allVariants;
	const selectedVariant = product.site_product_selection === "lowest_price_first" || product.site_product_selection === null ? getLowestPriceVariant(variants) : variants[0];
	return {
		price_in_cents: selectedVariant?.prices?.[0]?.sale_amount || selectedVariant?.prices?.[0]?.amount || 0,
		list_price_in_cents: selectedVariant?.prices?.[0]?.amount || 0,
		currency: selectedVariant?.prices?.[0]?.currency_code || "eur",
		currency_info: selectedVariant?.prices?.[0]?.currency || null
	};
};
/**
* Thrown by every function here when the store answers with an error status.
* Some failures are only distinguishable from the response body, so it is kept
* on `body` — see `isBookingSlotTakenError`.
*/
var EcommerceApiError = class extends Error {
	status;
	body;
	constructor(status, statusText, body) {
		super(`HTTP ${status}: ${statusText}`);
		this.name = "EcommerceApiError";
		this.status = status;
		this.body = body;
	}
};
/** Falls back to UTC where the runtime has no zone. On a server this is the server's zone. */
var getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
var TRANSIENT_FETCH_RETRY_DELAY_MS = 250;
/** Set by the platform's WebMCP tools when an AI agent changed this cart, so the order is attributed to it. */
var getWebMcpCheckoutAttribution = () => {
	if (typeof window === "undefined") return null;
	try {
		return window.__horizonsWebMcp?.startCheckout() ?? null;
	} catch {
		return null;
	}
};
var request = async (url, init) => {
	const send = () => fetch(url, {
		...init,
		headers: {
			"Content-Type": "application/json",
			...init?.headers
		}
	});
	let response;
	try {
		response = await send();
	} catch (error) {
		if (init?.method && init.method.toUpperCase() !== "GET") throw error;
		await new Promise((resolve) => setTimeout(resolve, TRANSIENT_FETCH_RETRY_DELAY_MS));
		response = await send();
	}
	if (!response.ok) throw new EcommerceApiError(response.status, response.statusText, await response.json().catch(() => null));
	return await response.json();
};
var normalizeProduct = (product, images) => {
	const { price_in_cents, currency, currency_info } = getProductPrice(product);
	return {
		id: product.id || "",
		url_handle: product.url_handle || product.slug || product.page_settings?.seoSlug || product.seo_settings?.slug || product.id || "",
		seo: resolveSeo(product),
		title: product.title || "",
		subtitle: product.subtitle ?? null,
		ribbon_text: product.ribbon_text ?? null,
		description: product.description || "",
		image: product.thumbnail || "",
		price_in_cents,
		currency,
		currency_info,
		price_formatted: formatCurrency(price_in_cents, currency_info),
		purchasable: product.is_available ?? product.purchasable ?? false,
		order: product.order || 0,
		site_product_selection: product.site_product_selection ?? null,
		images: extractImages(images),
		options: extractProductOptions(product.options),
		variants: extractVariants(product.variants),
		collections: extractCollections(product.product_collections),
		additional_info: extractAdditionalInfo(product.additional_info),
		seo_settings: product.seo_settings ?? null,
		type: { value: product.type?.value || "" },
		custom_fields: extractCustomFields(product.custom_fields),
		related_products: extractRelatedProducts(product.related_products),
		reviews_analytics: extractReviewsAnalytics(product.reviewsAnalytics),
		updated_at: product.updated_at || ""
	};
};
/**
* GET /store/{store_id}/products — paginated product list.
*
* Subscription plans come back like any other product, so storefront listings
* exclude them and the pricing page asks for them on its own with
* `getProducts({ type: 'subscription' })`.
*
* @example
* // apps/web/src/routes/shop.tsx
* export async function loader() {
*   const { products } = await getProducts({
*     limit: 24,
*     sort_by: 'order',
*     order: 'ASC',
*     exclude_types: 'subscription',
*   });
*   return { products };
* }
*/
async function getProducts({ ids, offset, limit, order, sort_by, is_hidden, to_date, type, exclude_types, type_ids, collection_ids, sort } = {}) {
	const queryParams = new URLSearchParams(sort || "");
	if (ids) ids.forEach((id) => {
		queryParams.append("ids[]", id);
	});
	if (offset) queryParams.append("offset", String(offset));
	if (limit) queryParams.append("limit", String(limit));
	if (order) queryParams.append("order", String(order).toUpperCase());
	if (sort_by) queryParams.append("sort_by", String(sort_by));
	if (is_hidden) queryParams.append("is_hidden", String(is_hidden));
	if (to_date) queryParams.append("to_date", String(to_date));
	if (type) queryParams.append("type", String(type));
	if (exclude_types) queryParams.append("exclude_types", String(exclude_types));
	if (type_ids) (Array.isArray(type_ids) ? type_ids : [type_ids]).forEach((id) => {
		queryParams.append("type_ids", String(id));
	});
	if (collection_ids) (Array.isArray(collection_ids) ? collection_ids : [collection_ids]).forEach((id) => {
		queryParams.append("collection_ids[]", String(id));
	});
	const queryString = queryParams.toString();
	const data = await request(`${ECOMMERCE_API_URL}/store/${ECOMMERCE_STORE_ID}/products${queryString ? `?${queryString}` : ""}`);
	return {
		count: data.count,
		offset: data.offset,
		limit: data.limit,
		products: (data.products || []).map((product) => normalizeProduct(product, product.images))
	};
}
var isProductPathSegment = (value) => value !== "" && value !== "." && value !== ".." && !/[/\\]/.test(value);
/**
* GET /store/{store_id}/products/{id} — one product with every detail field.
*
* Takes a raw id, so it is the wrong entry point for a product page URL — use
* `getProductByHandle` there and keep the id out of the address bar.
*
* @example
* const product = await getProduct(line.productId);
*/
async function getProduct(id, { field } = {}) {
	if (!isProductPathSegment(id)) throw new EcommerceApiError(404, "Not Found", null);
	const queryParams = new URLSearchParams();
	if (field) queryParams.append("field", String(field));
	const queryString = queryParams.toString();
	const product = (await request(`${ECOMMERCE_API_URL}/store/${ECOMMERCE_STORE_ID}/products/${encodeURIComponent(id)}${queryString ? `?${queryString}` : ""}`)).product;
	return {
		...normalizeProduct(product, product.media),
		status: product.status || "",
		created_at: product.created_at || "",
		deleted_at: product.deleted_at ?? null,
		metadata: product.metadata ?? null
	};
}
/**
* The same lookup as `getProduct`, keyed by `seo_settings.slug` instead of the
* id. Prefer `getProductByHandle` unless you know the value is a slug.
*/
async function getProductBySlug(slug) {
	return await getProduct(slug, { field: "slug" });
}
/**
* Resolves whatever `url_handle` put in the URL — slug or id — back to the
* product. **This is what a product page loader calls**, so the page works for
* the slug URLs you link everywhere and still answers an older id URL someone
* bookmarked or a search engine already indexed.
*
* A slug is unique within the store but the merchant can change it, so a handle
* that no longer exists is an ordinary 404 rather than a bug.
*
* @example
* // apps/web/src/routes/product.$handle.tsx
* export async function loader({ params }: Route.LoaderArgs) {
*   try {
*     return { product: await getProductByHandle(params.handle) };
*   }
*   catch (error) {
*     if (error instanceof EcommerceApiError && error.status === 404) {
*       throw new Response('Not found', { status: 404 });
*     }
*
*     throw error;
*   }
* }
*/
async function getProductByHandle(handle) {
	return handle.startsWith(PRODUCT_ID_PREFIX) ? await getProduct(handle) : await getProductBySlug(handle);
}
/**
* GET /store/{store_id}/variants — live stock, so a buyer cannot order what is
* sold out. Only meaningful for variants with `manage_inventory: true`, and
* worth re-checking right before checkout rather than trusting a cached list.
*
* @example
* const { variants } = await getProductQuantities({
*   fields: 'inventory_quantity',
*   product_ids: ['prod_123'],
* });
*/
async function getProductQuantities({ fields, product_ids }) {
	const queryParams = new URLSearchParams();
	queryParams.append("fields", fields);
	product_ids.forEach((id) => {
		queryParams.append("product_ids[]", id);
	});
	return { variants: ((await request(`${ECOMMERCE_API_URL}/store/${ECOMMERCE_STORE_ID}/variants?${queryParams.toString()}`)).variants || []).map((variant) => ({
		id: variant.id || "",
		inventory_quantity: variant.inventory_quantity ?? null
	})) };
}
var getCheckoutLanguage = async () => {
	return (await request(`${ECOMMERCE_API_URL}/store/${ECOMMERCE_STORE_ID}/settings`)).store_owner?.language;
};
var toAnalyticsItem = ({ product, variant, quantity = 1 }) => ({
	item_id: variant.id || product.id,
	item_name: product.title,
	...variant.title && { item_variant: variant.title },
	price: Number(toPriceUnits(variant.sale_price_in_cents ?? variant.price_in_cents, variant.currency_info)),
	quantity
});
/**
* Reports a storefront event to the merchant's Google Analytics and Meta Pixel.
* Browser-only and safe to call anywhere: it does nothing on the server, and
* nothing until the merchant connects them in the store dashboard and the site is
* published. Call it from event handlers and effects, never from a `loader`.
*
* @example
* trackEcommerceEvent({ event: EcommerceTrackingEvent.AddToCart, items: [{ product, variant, quantity }] });
*/
function trackEcommerceEvent({ event, items }) {
	if (typeof window === "undefined" || !items.length) return;
	const analyticsItems = items.map(toAnalyticsItem);
	const { variant } = items[0];
	window.horizonsEcommerceTracking?.track(event, {
		currency: (variant.currency || variant.currency_info?.code || "").toUpperCase(),
		value: analyticsItems.reduce((total, item) => total + item.price * item.quantity, 0),
		items: analyticsItems
	});
}
var readConsentCategories = () => {
	const prefix = `${CONSENT_COOKIE$1}=`;
	const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(prefix));
	try {
		const categories = cookie ? JSON.parse(decodeURIComponent(cookie.slice(prefix.length))).categories : null;
		return Array.isArray(categories) ? categories : null;
	} catch {
		return null;
	}
};
var getCheckoutConsentParams = () => {
	const categories = readConsentCategories();
	const isAccepted = (category) => !!categories?.includes(category);
	return new URLSearchParams({
		cookieConsentAnalytics: isAccepted("analytics") ? "1" : "0",
		cookieConsentMarketing: isAccepted("marketing") ? "1" : "0",
		cookieConsentPlatformAnalytics: isAccepted("platformAnalytics") ? "1" : "0"
	}).toString();
};
var getDomainCheckoutUrl = async () => {
	if (typeof window === "undefined") return;
	const { protocol, origin } = window.location;
	if (protocol !== "https:") return;
	try {
		const response = await fetch(`${DOMAIN_CHECKOUT_PATH}?probe=${Date.now()}`, {
			cache: "no-store",
			signal: AbortSignal.timeout(DOMAIN_CHECKOUT_PROBE_TIMEOUT_MS)
		});
		return response.ok && (await response.text()).includes(DOMAIN_CHECKOUT_MARKER) ? `${origin}${DOMAIN_CHECKOUT_PATH}` : void 0;
	} catch {
		return;
	}
};
/**
* POST /store/{store_id}/checkout — creates a payment session and returns the
* checkout URL. Redirect the buyer to it; there is no local payment step. The URL
* is usually this site's own `/checkout/` page, which the platform serves — never
* create a route, page or file at `/checkout` itself.
*
* `successUrl` / `cancelUrl` must be absolute, so build them from the current
* origin. Call this from a click handler (it needs `window.location.origin` and
* ends in a redirect), not from a server `loader`.
*
* Both are pages you have to build and register, because the buyer is sent to them
* whether they exist or not. The success page is what empties the cart — this
* client never touches `localStorage` — while the cancel page leaves it alone. Do
* not clear the cart before redirecting: an abandoned checkout has to come back to
* a full one.
*
* An appointment is checked out on its own: exactly one item, `quantity: 1`, with
* the chosen `time_slot` and its `time_zone`. Mixing a booking with anything else
* is rejected, which is why bookings never enter the cart.
*
* @example
* const { url } = await initializeCheckout({
*   items: cart.map(line => ({ variant_id: line.variantId, quantity: line.quantity })),
*   successUrl: `${window.location.origin}/checkout/success`,
*   cancelUrl: `${window.location.origin}/checkout/cancelled`,
* });
* window.location.href = url;
*
* @example
* // An appointment, straight from the slot picker.
* const { url } = await initializeCheckout({
*   items: [{ variant_id: variant.id, quantity: 1, time_slot: slot, time_zone: timeZone }],
*   successUrl: `${window.location.origin}/checkout/success`,
*   cancelUrl: `${window.location.origin}/product/${product.url_handle}`,
* });
*/
async function initializeCheckout({ items, successUrl, cancelUrl, locale, customer }) {
	const languagePromise = getCheckoutLanguage().catch(() => "en");
	const checkoutUrl = await getDomainCheckoutUrl();
	const webmcp = getWebMcpCheckoutAttribution();
	const data = await request(`${ECOMMERCE_API_URL}/store/${ECOMMERCE_STORE_ID}/checkout`, {
		method: "POST",
		body: JSON.stringify({
			items,
			successUrl,
			cancelUrl,
			checkoutUrl,
			locale,
			timeZone: getBrowserTimeZone(),
			customer,
			...webmcp && { webmcp }
		})
	});
	const language = await languagePromise;
	return { url: `${data.url}&lang=${language?.toLowerCase() || "en"}&${getCheckoutConsentParams()}` };
}
/**
* GET /v2/channels/{sales_channel_id}/products?q= — free-text product search.
*
* Requires the site's sales channel id (`scha_*`); a raw store id is not accepted.
* Scoped to this site's sales channel, so a product sold only through another
* channel never shows up. Matching is case-insensitive over the product title,
* and a term with no word of 3 or more characters matches nothing.
*
* Hits come back as {@link SearchProduct}, the `getProducts` shape plus
* `list_price_formatted` and `is_price_range`, so the same product card renders
* both. Stock and booking data may be missing — call `getProduct` once the
* visitor picks a result.
*
* @example
* // apps/web/src/routes/search.tsx
* export async function loader({ request }: Route.LoaderArgs) {
*   const query = new URL(request.url).searchParams.get('q') || '';
*   return await searchProducts({ query });
* }
*/
async function searchProducts({ query, pageSize = DEFAULT_SEARCH_LIMIT }) {
	const trimmedQuery = query?.trim();
	if (!trimmedQuery) return {
		products: [],
		count: 0
	};
	const queryParams = new URLSearchParams({
		q: trimmedQuery.slice(0, MAX_SEARCH_QUERY_LENGTH),
		limit: String(Math.min(pageSize, MAX_SEARCH_LIMIT))
	});
	try {
		const data = await request(`${ECOMMERCE_API_URL}/v2/channels/${ECOMMERCE_STORE_ID}/products?${queryParams}`);
		return {
			count: data.count || 0,
			products: (data.data || []).map((product) => {
				const { price_in_cents, list_price_in_cents, currency_info } = getProductPrice(product);
				const priceRange = product.price;
				return {
					...normalizeProduct(product, product.images),
					list_price_formatted: list_price_in_cents > price_in_cents ? formatCurrency(list_price_in_cents, currency_info) : null,
					is_price_range: Boolean(priceRange && priceRange.lowest_amount !== priceRange.highest_amount)
				};
			})
		};
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 400) return {
			products: [],
			count: 0
		};
		throw error;
	}
}
// src/hooks/use-ecommerce-cart.tsx
/**
* What identifies a cart line. Two different candidates in one category must
* stay separate lines, so the chosen candidate is part of the key: a vote for
* "Arsa Pradipta" and a vote for "Bima Nugraha" in the same category are two
* lines, not one merged line.
*/
var cartLineKey = (line) => line.donationAmountInCents ? `${line.variantId}:${line.donationAmountInCents}` : line.candidate ? `${line.variantId}:${line.candidate}` : line.variantId;
/**
* A cart line for a variant picked on a product page or card. Pass
* `donationAmountInCents` for a custom-amount donation; its placeholder price is
* never used.
*/
var cartLineFromVariant = ({ product, variant, quantity = 1, donationAmountInCents, candidate, customFieldId }) => ({
	productId: product.id,
	variantId: variant.id,
	title: product.title,
	...product.variants.length > 1 && variant.title ? { variantTitle: variant.title } : {},
	priceInCents: donationAmountInCents ?? variant.sale_price_in_cents ?? variant.price_in_cents,
	currencyInfo: variant.currency_info,
	image: variant.image_url || product.image || null,
	quantity: donationAmountInCents ? 1 : quantity,
	manageInventory: variant.manage_inventory,
	...donationAmountInCents ? { donationAmountInCents } : {},
	...candidate ? { candidate } : {},
	...customFieldId ? { customFieldId } : {}
});
var toTrackingItem = (line, quantity = line.quantity) => ({
	product: {
		id: line.productId,
		title: line.title
	},
	variant: {
		id: line.variantId,
		price_in_cents: line.priceInCents,
		currency_info: line.currencyInfo,
		...line.variantTitle ? { title: line.variantTitle } : {}
	},
	quantity
});
var readStoredLines = () => {
	try {
		const stored = JSON.parse(localStorage.getItem("e-commerce-cart") ?? "[]");
		return Array.isArray(stored) ? stored : [];
	} catch {
		return [];
	}
};
var CartContext = createContext(null);
/**
* One cart for the whole site, persisted in localStorage and kept in step across
* tabs. Mount it once in `src/root.tsx`, around everything `Layout` renders, so
* the header badge, product pages and the cart page share it:
*
*   <body><CartProvider>{children}</CartProvider>…</body>
*
* It reports `add_to_cart` and `remove_from_cart` itself. Product views and
* opening the cart are still the page's to report (see the ecommerce skill).
*/
function CartProvider({ children }) {
	const [lines, setLines] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const linesRef = useRef(lines);
	useEffect(() => {
		linesRef.current = lines;
	}, [lines]);
	useEffect(() => {
		setLines(readStoredLines());
		setIsLoading(false);
		const onStorage = (event) => {
			if (event.key === "e-commerce-cart") setLines(readStoredLines());
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);
	useEffect(() => {
		if (!isLoading) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
	}, [lines, isLoading]);
	const addLine = useCallback((newLine) => {
		const quantity = newLine.donationAmountInCents ? 1 : Math.max(1, Math.floor(newLine.quantity ?? 1));
		const line = {
			...newLine,
			quantity
		};
		const key = cartLineKey(line);
		if (linesRef.current.find((current) => cartLineKey(current) === key) && line.donationAmountInCents) return;
		trackEcommerceEvent({
			event: EcommerceTrackingEvent.AddToCart,
			items: [toTrackingItem(line)]
		});
		setLines((current) => current.some((item) => cartLineKey(item) === key) ? current.map((item) => cartLineKey(item) === key ? {
			...item,
			quantity: item.quantity + quantity
		} : item) : [...current, line]);
	}, []);
	const removeLine = useCallback((key) => {
		const line = linesRef.current.find((current) => cartLineKey(current) === key);
		if (!line) return;
		trackEcommerceEvent({
			event: EcommerceTrackingEvent.RemoveFromCart,
			items: [toTrackingItem(line)]
		});
		setLines((current) => current.filter((item) => cartLineKey(item) !== key));
	}, []);
	const setQuantity = useCallback((key, quantity) => {
		const line = linesRef.current.find((current) => cartLineKey(current) === key);
		const nextQuantity = Math.floor(quantity);
		if (!line || line.donationAmountInCents || nextQuantity === line.quantity) return;
		if (nextQuantity <= 0) {
			removeLine(key);
			return;
		}
		const delta = nextQuantity - line.quantity;
		trackEcommerceEvent({
			event: delta > 0 ? EcommerceTrackingEvent.AddToCart : EcommerceTrackingEvent.RemoveFromCart,
			items: [toTrackingItem(line, Math.abs(delta))]
		});
		setLines((current) => current.map((item) => cartLineKey(item) === key ? {
			...item,
			quantity: nextQuantity
		} : item));
	}, [removeLine]);
	const clear = useCallback(() => setLines([]), []);
	const value = useMemo(() => ({
		lines,
		isLoading,
		itemCount: lines.reduce((total, line) => total + line.quantity, 0),
		totalInCents: lines.reduce((total, line) => total + line.priceInCents * line.quantity, 0),
		currencyInfo: lines[0]?.currencyInfo ?? null,
		addLine,
		setQuantity,
		removeLine,
		clear
	}), [
		lines,
		isLoading,
		addLine,
		setQuantity,
		removeLine,
		clear
	]);
	return /* @__PURE__ */ jsx(CartContext.Provider, {
		value,
		children
	});
}
function useCart() {
	const cart = useContext(CartContext);
	if (!cart) throw new Error("useCart() needs <CartProvider> — mount it once in src/root.tsx");
	return cart;
}
// src/components/site-header.tsx
function SiteHeader() {
	const cart = useCart();
	return /* @__PURE__ */ jsxs("header", {
		className: "site-header",
		children: [
			/* @__PURE__ */ jsxs(Link, {
				to: "/",
				className: "brand",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "brand-mark",
						children: /* @__PURE__ */ jsx(Check, { size: 23 })
					}),
					"Berkabaret",
					/* @__PURE__ */ jsx("sup", { children: "®" })
				]
			}),
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Navigasi utama",
				children: [/* @__PURE__ */ jsx("a", {
					href: "/#kandidat",
					children: "Kategori"
				}), /* @__PURE__ */ jsxs("a", {
					href: "/#cara-voting",
					children: ["Cara voting ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 13 })]
				})]
			}),
			/* @__PURE__ */ jsxs(Link, {
				to: "/cart",
				className: "cart-link",
				children: [
					/* @__PURE__ */ jsx(ShoppingBag, { size: 18 }),
					/* @__PURE__ */ jsx("span", { children: "Keranjang" }),
					/* @__PURE__ */ jsx("b", { children: cart.isLoading ? "–" : cart.lines.length })
				]
			})
		]
	});
}
// src/lib/cookie-consent.ts
var CONSENT_COOKIE = "cc_cookie";
var CONSENT_MAX_AGE_SECONDS = 0xeff100;
var CONSENT_EVENT = "cc:onConsent";
var CONSENT_CHANGE_EVENT = "cc:onChange";
var PREFERENCES_REQUESTED_EVENT = "horizons:cookie-preferences-requested";
/**
* Cookie categories the visitor chooses between. `Necessary` is always granted.
* The store's Google Analytics stores cookies only with `Analytics`, its Meta Pixel
* loads only with `Marketing`, and checkout lets Hostinger's own analytics
* (Amplitude) use cookies only with `PlatformAnalytics`. Gate any script you add
* the same way.
*/
var CookieConsentCategory = {
	Necessary: "necessary",
	Analytics: "analytics",
	Marketing: "marketing",
	PlatformAnalytics: "platformAnalytics"
};
/** The categories the visitor accepted, or `null` before they have chosen. Browser only. */
function getConsentCategories() {
	if (typeof document === "undefined") return null;
	const prefix = `${CONSENT_COOKIE}=`;
	const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(prefix));
	try {
		const categories = cookie ? JSON.parse(decodeURIComponent(cookie.slice(prefix.length))).categories : null;
		return Array.isArray(categories) ? categories : null;
	} catch {
		return null;
	}
}
function hasConsentDecision() {
	return getConsentCategories() !== null;
}
function isConsentGranted(category) {
	return !!getConsentCategories()?.includes(category);
}
/** Stores the visitor's choice and tells the platform's tracking about it. */
function saveConsent({ analytics, marketing, platformAnalytics }) {
	const isFirstDecision = !hasConsentDecision();
	const categories = [
		CookieConsentCategory.Necessary,
		...analytics ? [CookieConsentCategory.Analytics] : [],
		...marketing ? [CookieConsentCategory.Marketing] : [],
		...platformAnalytics ? [CookieConsentCategory.PlatformAnalytics] : []
	];
	const value = encodeURIComponent(JSON.stringify({
		categories,
		consentTimestamp: (/* @__PURE__ */ new Date()).toISOString()
	}));
	document.cookie = `${CONSENT_COOKIE}=; max-age=0; path=/`;
	document.cookie = `${CONSENT_COOKIE}=${value}; max-age=${CONSENT_MAX_AGE_SECONDS}; path=/; SameSite=None; Secure; Partitioned`;
	window.dispatchEvent(new CustomEvent(isFirstDecision ? CONSENT_EVENT : CONSENT_CHANGE_EVENT, { detail: { categories } }));
}
function acceptAllCookies() {
	saveConsent({
		analytics: true,
		marketing: true,
		platformAnalytics: true
	});
}
function rejectOptionalCookies() {
	saveConsent({
		analytics: false,
		marketing: false,
		platformAnalytics: false
	});
}
/** Reopens the preferences for a "Cookie settings" link, typically in the footer. */
function openCookiePreferences() {
	window.dispatchEvent(new Event(PREFERENCES_REQUESTED_EVENT));
}
/** Lets the banner react to `openCookiePreferences`. Returns the unsubscribe function. */
function onCookiePreferencesRequested(callback) {
	window.addEventListener(PREFERENCES_REQUESTED_EVENT, callback);
	return () => window.removeEventListener(PREFERENCES_REQUESTED_EVENT, callback);
}
// src/components/site-footer.tsx
function SiteFooter() {
	return /* @__PURE__ */ jsxs("footer", {
		className: "site-footer",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs(Link, {
				className: "brand",
				to: "/",
				children: [/* @__PURE__ */ jsx(Check, {}), "Berkabaret"]
			}), /* @__PURE__ */ jsx("p", { children: "By Kolkative" })] }),
			/* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsxs("a", {
					href: "/#kandidat",
					children: ["Pilih kategori ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 14 })]
				}),
				/* @__PURE__ */ jsx("a", {
					href: "/#panduan",
					children: "Panduan & ketentuan"
				}),
				/* @__PURE__ */ jsx("button", {
					onClick: openCookiePreferences,
					children: "Pengaturan cookie"
				})
			] }),
			/* @__PURE__ */ jsxs("small", { children: [
				"© 2026 Kabaret of the Year by Kolkative",
				/* @__PURE__ */ jsx("br", {}),
				"Powered by Singlet Bandung."
			] })
		]
	});
}
// src/hooks/use-cookie-banner.ts
var NO_OPTIONAL_COOKIES = {
	analytics: false,
	marketing: false,
	platformAnalytics: false
};
var grantedChoices = () => ({
	analytics: isConsentGranted(CookieConsentCategory.Analytics),
	marketing: isConsentGranted(CookieConsentCategory.Marketing),
	platformAnalytics: isConsentGranted(CookieConsentCategory.PlatformAnalytics)
});
/**
* Everything the site's cookie banner does, and nothing about how it looks:
* render whatever markup fits the site from these values.
*
* - `isOpen` is false on the server and during hydration, then true until the
*   visitor decides, so the banner never flashes for someone who already chose.
* - A footer "Cookie settings" link calling `openCookiePreferences()` from
*   `@/lib/cookie-consent` reopens it with `isCustomizing` true and the toggles
*   pre-filled from what the visitor granted before.
* - Toggles start unticked: never pre-tick an optional category.
*
*   const banner = useCookieBanner();
*   if (!banner.isOpen) return null;
*   // banner.acceptAll, banner.rejectOptional, banner.customize,
*   // banner.choices + banner.setChoice('analytics', checked), banner.saveChoices
*/
function useCookieBanner() {
	const [isOpen, setIsOpen] = useState(false);
	const [isCustomizing, setIsCustomizing] = useState(false);
	const [choices, setChoices] = useState(NO_OPTIONAL_COOKIES);
	useEffect(() => {
		setIsOpen(!hasConsentDecision());
		return onCookiePreferencesRequested(() => {
			setChoices(grantedChoices());
			setIsCustomizing(true);
			setIsOpen(true);
		});
	}, []);
	const finish = useCallback((save) => {
		save();
		setIsCustomizing(false);
		setIsOpen(false);
	}, []);
	return {
		isOpen,
		isCustomizing,
		choices,
		setChoice: useCallback((category, isGranted) => {
			setChoices((current) => ({
				...current,
				[category]: isGranted
			}));
		}, []),
		customize: useCallback(() => {
			setChoices(grantedChoices());
			setIsCustomizing(true);
		}, []),
		acceptAll: useCallback(() => finish(acceptAllCookies), [finish]),
		rejectOptional: useCallback(() => finish(rejectOptionalCookies), [finish]),
		saveChoices: useCallback(() => finish(() => saveConsent(choices)), [finish, choices])
	};
}
// src/components/cookie-banner.tsx
function CookieBanner() {
	const b = useCookieBanner();
	if (!b.isOpen) return null;
	return /* @__PURE__ */ jsxs("section", {
		className: "cookie-banner",
		role: "dialog",
		"aria-label": "Preferensi cookie",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Cookie, dengan izin Anda." }), /* @__PURE__ */ jsx("p", { children: "Cookie penting menjalankan checkout. Cookie opsional hanya digunakan sesuai pilihan Anda." })] }),
			b.isCustomizing && /* @__PURE__ */ jsx("fieldset", { children: [
				{
					key: "analytics",
					label: "Analitik situs",
					desc: "Statistik kunjungan situs."
				},
				{
					key: "marketing",
					label: "Pemasaran",
					desc: "Pengukuran iklan dan iklan personal."
				},
				{
					key: "platformAnalytics",
					label: "Analitik platform",
					desc: "Hostinger mengukur penggunaan toko melalui Amplitude untuk meningkatkan layanan."
				}
			].map((c) => /* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("input", {
				type: "checkbox",
				checked: b.choices[c.key],
				onChange: (e) => b.setChoice(c.key, e.target.checked)
			}), /* @__PURE__ */ jsxs("span", { children: [c.label, /* @__PURE__ */ jsx("small", { children: c.desc })] })] }, c.key)) }),
			/* @__PURE__ */ jsxs("div", {
				className: "cookie-actions",
				children: [
					/* @__PURE__ */ jsx("button", {
						onClick: b.rejectOptional,
						children: "Tolak opsional"
					}),
					/* @__PURE__ */ jsx("button", {
						onClick: b.acceptAll,
						children: "Terima semua"
					}),
					/* @__PURE__ */ jsx("button", {
						onClick: b.isCustomizing ? b.saveChoices : b.customize,
						children: b.isCustomizing ? "Simpan pilihan" : "Sesuaikan"
					})
				]
			})
		]
	});
}
// src/root.tsx
var root_exports = /* @__PURE__ */ __exportAll({
	ErrorBoundary: () => ErrorBoundary,
	Layout: () => Layout,
	default: () => root_default,
	headers: () => headers,
	links: () => links,
	loader: () => loader$7
});
var links = () => [
	{
		rel: "stylesheet",
		href: src_default,
		precedence: "default"
	},
	{
		rel: "icon",
		href: "/favicon.png",
		type: "image/png"
	},
	{
		rel: "preconnect",
		href: "https://fonts.googleapis.com"
	},
	{
		rel: "preconnect",
		href: "https://fonts.gstatic.com",
		crossOrigin: "anonymous"
	},
	{
		rel: "stylesheet",
		href: "https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
	}
];
/**
* Publishes the site's public origin, which `seo()` reads to build canonical and
* `og:url` tags, and advertises the sitemap to crawlers that read response
* headers rather than HTML.
*
* A `meta` export can only reach server data through `matches`, and the `headers`
* export cannot see loader data at all, so both have to travel this way.
*/
function loader$7({ request }) {
	const origin = siteOrigin(request);
	return data({ origin }, { headers: { Link: `<${origin}/sitemap.xml>; rel="sitemap"; type="application/xml"` } });
}
/**
* A page route that exports `headers` replaces this one, so merge `parentHeaders`
* there rather than returning only that route's own headers.
*/
function headers({ loaderHeaders }) {
	return loaderHeaders;
}
function Layout({ children }) {
	return /* @__PURE__ */ jsxs("html", {
		lang: "id",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ jsxs("head", { children: [
			/* @__PURE__ */ jsx("meta", { charSet: "utf-8" }),
			/* @__PURE__ */ jsx("meta", {
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			}),
			/* @__PURE__ */ jsx(Meta, {}),
			/* @__PURE__ */ jsx(Links, {}),
			/* @__PURE__ */ jsx(HorizonsPreviewScripts, {})
		] }), /* @__PURE__ */ jsxs("body", {
			suppressHydrationWarning: true,
			children: [
				/* @__PURE__ */ jsx("div", {
					id: "root",
					children
				}),
				/* @__PURE__ */ jsx(ScrollRestoration, {}),
				/* @__PURE__ */ jsx(Scripts, {})
			]
		})]
	});
}
var root_default = UNSAFE_withComponentProps(function App() {
	return /* @__PURE__ */ jsxs(CartProvider, { children: [
		/* @__PURE__ */ jsx(SiteHeader, {}),
		/* @__PURE__ */ jsx(Outlet, {}),
		/* @__PURE__ */ jsx(SiteFooter, {}),
		/* @__PURE__ */ jsx(CookieBanner, {})
	] });
});
var ErrorBoundary = UNSAFE_withErrorBoundaryProps(function ErrorBoundary({ error }) {
	isRouteErrorResponse(error) && error.status;
	let message = "Terjadi kendala";
	let details = "Layanan sementara tidak tersedia. Silakan coba lagi.";
	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? "404" : "Terjadi kendala";
		details = error.status === 404 ? "Halaman yang diminta tidak ditemukan." : details;
	}
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx("h1", { children: message }), /* @__PURE__ */ jsx("p", { children: details })] });
});
// src/lib/seo.ts
var ROOT_ROUTE_ID = "root";
/** The site's public origin, as published by the root loader. */
var siteOriginFrom = (matches) => {
	return (matches.find((match) => match?.id === ROOT_ROUTE_ID)?.loaderData)?.origin ?? "";
};
var absoluteUrl = (origin, target) => {
	if (/^https?:\/\//.test(target)) return target;
	return `${origin}${target.startsWith("/") ? target : `/${target}`}`;
};
function seo({ matches, location }, input) {
	const origin = siteOriginFrom(matches);
	const canonical = absoluteUrl(origin, input.path ?? location.pathname);
	const imageUrl = input.image ? absoluteUrl(origin, input.image) : "";
	const tags = [
		{ title: input.title },
		{
			name: "description",
			content: input.description
		},
		{
			property: "og:title",
			content: input.title
		},
		{
			property: "og:description",
			content: input.description
		},
		{
			property: "og:type",
			content: input.type ?? "website"
		},
		{
			name: "twitter:card",
			content: imageUrl ? "summary_large_image" : "summary"
		},
		{
			name: "twitter:title",
			content: input.title
		},
		{
			name: "twitter:description",
			content: input.description
		}
	];
	if (origin) tags.push({
		tagName: "link",
		rel: "canonical",
		href: canonical
	}, {
		property: "og:url",
		content: canonical
	});
	if (imageUrl) tags.push({
		property: "og:image",
		content: imageUrl
	}, {
		name: "twitter:image",
		content: imageUrl
	});
	if (input.noindex) tags.push({
		name: "robots",
		content: "noindex"
	});
	for (const block of [input.jsonLd ?? []].flat()) tags.push({ "script:ld+json": block });
	return tags;
}
// src/components/home/hero.tsx
function Hero() {
	return /* @__PURE__ */ jsxs("section", {
		className: "hero",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "hero-meta",
				children: [/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("i", {}), " DUKUNG PILIHANMU"] }), /* @__PURE__ */ jsx("span", { children: "SETIAP SUARA BERARTI / 01" })]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "hero-title",
				children: [/* @__PURE__ */ jsxs("h1", { children: [
					"Kabaret",
					/* @__PURE__ */ jsx("br", {}),
					"of the",
					/* @__PURE__ */ jsx("br", {}),
					/* @__PURE__ */ jsx("span", { children: "Year." }),
					/* @__PURE__ */ jsx("span", {
						className: "headline-check",
						children: /* @__PURE__ */ jsx(Check, {})
					})
				] }), /* @__PURE__ */ jsxs("div", {
					className: "hero-caption",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: "eyebrow",
							children: [
								"KECIL NOMINALNYA.",
								/* @__PURE__ */ jsx("br", {}),
								"BESAR DUKUNGANNYA."
							]
						}),
						/* @__PURE__ */ jsx("p", { children: "Beri suara untuk kategori pilihanmu. Tentukan jumlah dukungan, lalu selesaikan pembayaran dalam satu checkout." }),
						/* @__PURE__ */ jsxs("a", {
							className: "button primary",
							href: "#kandidat",
							children: ["Pilih kategori ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 19 })]
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "secure",
							children: [/* @__PURE__ */ jsx(ShieldCheck, { size: 15 }), " Checkout pembayaran terintegrasi"]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "hero-bottom",
				children: [/* @__PURE__ */ jsxs("a", {
					className: "scroll-hint",
					href: "#kandidat",
					children: [/* @__PURE__ */ jsx(ArrowDown, { size: 20 }), /* @__PURE__ */ jsxs("span", { children: [
						"Kenali kategori.",
						/* @__PURE__ */ jsx("br", {}),
						"Tentukan pilihanmu."
					] })]
				}), /* @__PURE__ */ jsxs("div", {
					className: "price-stamp",
					children: [
						/* @__PURE__ */ jsx("span", { children: "1 SUARA =" }),
						/* @__PURE__ */ jsxs("strong", { children: [/* @__PURE__ */ jsx("small", { children: "Rp" }), "1.000"] }),
						/* @__PURE__ */ jsxs("span", { children: ["BISA DUKUNG LEBIH DARI SATU SUARA ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 14 })] })
					]
				})]
			})
		]
	});
}
// src/lib/vote-money.ts
/** Keep the store's decimal conversion, then localize its displayed amount. */
function voteMoney(amount, currency) {
	const formatted = formatCurrency(amount, currency);
	if (currency?.code?.toLowerCase() !== "idr") return formatted;
	const numeric = formatted.match(/\d+(?:\.\d+)?/);
	if (!numeric) return formatted;
	return `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(Number(numeric[0]))}`;
}
// src/components/home/candidates.tsx
function Candidates({ products }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "candidates section-rail",
		id: "kandidat",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "section-heading",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
					className: "eyebrow",
					children: "01 / PILIHAN ADA DI TANGANMU"
				}), /* @__PURE__ */ jsx("h2", { children: "Siapa pilihanmu?" })] }), /* @__PURE__ */ jsxs("p", { children: [
					"Satu kategori, banyak kandidat.",
					/* @__PURE__ */ jsx("br", {}),
					"Pilih kandidat yang ingin kamu dukung."
				] })]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "demo-note",
				children: [/* @__PURE__ */ jsx("span", { children: "KATEGORI CONTOH" }), " Nama kategori dan kandidat dapat diubah oleh penyelenggara sebelum voting dibuka."]
			}),
			!products.length ? /* @__PURE__ */ jsx("p", {
				className: "empty-state",
				children: "Belum ada kategori yang tersedia."
			}) : /* @__PURE__ */ jsx("div", {
				className: "candidate-grid",
				children: products.map((p, index) => {
					const v = p.variants[0];
					const available = p.purchasable && v;
					return /* @__PURE__ */ jsxs("article", {
						className: "candidate",
						children: [/* @__PURE__ */ jsxs(Link, {
							to: `/product/${p.url_handle}`,
							className: `candidate-art art-${index % 4}`,
							"aria-label": `Lihat ${p.title}`,
							children: [p.image ? /* @__PURE__ */ jsx("img", {
								src: p.image,
								alt: p.title
							}) : /* @__PURE__ */ jsxs(Fragment, { children: [
								/* @__PURE__ */ jsx("span", {
									className: "art-label",
									children: "PILIHANMU BERARTI"
								}),
								/* @__PURE__ */ jsx("strong", {
									className: "art-title",
									children: p.title
								}),
								/* @__PURE__ */ jsx("span", {
									className: "art-symbol",
									children: /* @__PURE__ */ jsx(ArrowUpRight, {})
								})
							] }), /* @__PURE__ */ jsx("span", {
								className: "candidate-tag",
								children: "KATEGORI"
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "candidate-info",
							children: [
								/* @__PURE__ */ jsx(Link, {
									to: `/product/${p.url_handle}`,
									children: /* @__PURE__ */ jsx("h3", { children: p.title.replace(/^Vote /, "") })
								}),
								/* @__PURE__ */ jsxs("p", { children: [
									voteMoney(p.price_in_cents, p.currency_info),
									" ",
									/* @__PURE__ */ jsx("span", { children: "/ suara" })
								] }),
								/* @__PURE__ */ jsxs(Link, {
									className: "button vote-button",
									to: `/product/${p.url_handle}`,
									children: [available ? "Pilih kandidat" : "Tidak tersedia", /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "candidate-result",
									children: "15 kandidat per kategori · Hasil suara: belum dipublikasikan"
								})
							]
						})]
					}, p.id);
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "candidate-footnote",
				children: [/* @__PURE__ */ jsx(ShieldNotice, {}), /* @__PURE__ */ jsxs(Link, {
					to: "/cart",
					children: ["Lihat dukungan saya ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 15 })]
				})]
			})
		]
	});
}
function ShieldNotice() {
	return /* @__PURE__ */ jsx("p", { children: "Rp1.000 per suara · Minimum total checkout Rp15.000 (15 suara)." });
}
// src/components/home/guide.tsx
function Guide() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("section", {
		className: "guide section-rail",
		id: "cara-voting",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "guide-intro",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "eyebrow",
					children: "02 / SIMPEL DARI AWAL"
				}),
				/* @__PURE__ */ jsxs("h2", { children: [
					"Tiga langkah.",
					/* @__PURE__ */ jsx("br", {}),
					"Satu dukungan."
				] }),
				/* @__PURE__ */ jsxs("p", { children: [
					"Tidak perlu membuat akun.",
					/* @__PURE__ */ jsx("br", {}),
					"Langsung pilih, atur, dan bayar."
				] })
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "guide-steps",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("span", { children: "01" }),
					/* @__PURE__ */ jsx(MousePointer2, {}),
					/* @__PURE__ */ jsx("h3", { children: "Pilih kategori" }),
					/* @__PURE__ */ jsx("p", { children: "Kenali pilihan yang tersedia dan tambahkan suara untuk kategori favoritmu." })
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("span", { children: "02" }),
					/* @__PURE__ */ jsx(Check, {}),
					/* @__PURE__ */ jsx("h3", { children: "Atur jumlah suara" }),
					/* @__PURE__ */ jsx("p", { children: "Setiap suara Rp1.000. Gabungkan minimal 15 suara untuk memenuhi minimum checkout." })
				] }),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("span", { children: "03" }),
					/* @__PURE__ */ jsx(CreditCard, {}),
					/* @__PURE__ */ jsx("h3", { children: "Selesaikan pembayaran" }),
					/* @__PURE__ */ jsx("p", { children: "Lanjut ke checkout. Pilih metode yang tersedia dan ikuti instruksi pembayaran." })
				] })
			]
		})]
	}), /* @__PURE__ */ jsxs("section", {
		className: "faq section-rail",
		id: "panduan",
		children: [/* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsx("span", {
				className: "eyebrow",
				children: "03 / SEBELUM MEMBERI SUARA"
			}),
			/* @__PURE__ */ jsx("h2", { children: "Jelas dari awal." }),
			/* @__PURE__ */ jsxs("a", {
				href: "#kandidat",
				children: ["Siap menentukan pilihan? ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })]
			})
		] }), /* @__PURE__ */ jsxs("div", {
			className: "faq-list",
			children: [
				/* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", { children: "Berapa biaya untuk satu suara?" }), /* @__PURE__ */ jsx("p", { children: "Rp1.000 per suara. Minimum transaksi checkout saat ini adalah Rp15.000, sehingga Anda perlu memilih sedikitnya 15 suara. Jumlah tersebut bisa dibagi ke beberapa kategori." })] }),
				/* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", { children: "Kapan suara dianggap sah?" }), /* @__PURE__ */ jsx("p", { children: "Hanya pesanan dengan pembayaran terkonfirmasi yang menjadi dasar penghitungan suara. Pesanan menunggu pembayaran atau dibatalkan tidak dihitung. Penyelenggara merekap jumlah suara dari jumlah item pada pesanan berstatus dibayar di pengelolaan toko." })] }),
				/* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", { children: "Metode pembayaran apa yang tersedia?" }), /* @__PURE__ */ jsx("p", { children: "Metode pembayaran ditampilkan pada checkout sesuai penyedia yang diaktifkan penyelenggara. Periksa total akhir sebelum membayar. Jika metode belum tersedia, penyelenggara perlu mengaktifkannya di pengaturan pembayaran toko." })] }),
				/* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", { children: "Apakah hasil voting langsung ditampilkan?" }), /* @__PURE__ */ jsx("p", { children: "Belum. Situs ini tidak menampilkan angka hasil yang belum diverifikasi. Hasil ditetapkan penyelenggara dari pesanan yang sudah dibayar. Kategori yang tampil saat ini adalah contoh, bukan kompetisi resmi." })] }),
				/* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", { children: "Bagaimana jika pembayaran dibatalkan?" }), /* @__PURE__ */ jsx("p", { children: "Suara dalam keranjang tetap tersimpan untuk dicoba kembali. Jangan membayar ulang jika transaksi masih diproses; periksa status melalui checkout atau konfirmasi pesanan terlebih dahulu." })] })
			]
		})]
	})] });
}
// src/routes/home.tsx
var home_exports = /* @__PURE__ */ __exportAll({
	default: () => home_default,
	loader: () => loader$6,
	meta: () => meta$4
});
function meta$4({ matches, location }) {
	return seo({
		matches,
		location
	}, {
		title: "Kabaret of the Year — Dukung pilihanmu dengan Rp1.000 per suara",
		description: "Kabaret of the Year: beri suara untuk kategori pilihanmu dengan Rp1.000 per suara. Pilih kategori, atur jumlah suara, dan selesaikan pembayaran melalui checkout terintegrasi.",
		image: "https://images.hostinger.com/a68978be-015a-4f35-b556-6355021d5e95/6ea344d5-1cc4-414b-9eae-3dcc2bed1046.png",
		jsonLd: [{
			"@context": "https://schema.org",
			"@type": "WebSite",
			name: "Kabaret of the Year"
		}, {
			"@context": "https://schema.org",
			"@type": "Organization",
			name: "Kabaret of the Year"
		}]
	});
}
async function loader$6() {
	return getProducts({
		exclude_types: "subscription",
		limit: 100,
		sort_by: "title",
		order: "ASC"
	});
}
var home_default = UNSAFE_withComponentProps(function HomePage({ loaderData }) {
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(Hero, {}),
		/* @__PURE__ */ jsx(Candidates, { products: loaderData.products }),
		/* @__PURE__ */ jsx(Guide, {})
	] });
});
// src/data/candidates.ts
/** Fallback bila judul kategori tidak ditemukan di peta. */
var FALLBACK = Array.from({ length: 15 }, (_, i) => ({
	name: `Kandidat ${String(i + 1).padStart(2, "0")}`,
	team: null,
	photo: null,
	description: null
}));
var candidateEntriesByCategoryTitle = {
	"Actor of the Year": [
		"Faisal - Terminal 12",
		"Arby - Maskot",
		"Zaky - Keudu",
		"Ardi - Besas",
		"Yudeva - Bengsas X",
		"Afghan - Instrument",
		"Apenk - Nuansa",
		"Rafi - Nuansa",
		"Malik - Powerhouse",
		"Ibay - Epigonen X Tetris",
		"Ajim - Epigonen X E-Campione",
		"Ebho Ayey - Epigonen",
		"Gajah Mada - Sentra Rancage"
	],
	"Actress of the Year": [
		"Desty - Evo Ent. X Saturnus",
		"Nabilla - Kapastwo",
		"Ruby - Bakatuwla",
		"Kirana - Orion",
		"Ayu - Bengsas X",
		"Gita - Tenou",
		"Fetta - Paslibels",
		"Shagea - Nuansa",
		"Dita - Potret 19",
		"Almira - Teater Ah",
		"Bella - Maskot",
		"Devita - Pasta",
		"Keyjong - Epigonen"
	],
	"Director of the Year": [
		"Asep Andrian - Terase 06",
		"Fajar Nugraha - Evo Ent. X Saturnus",
		"Trismandiat - Tsawae Prod.",
		"Malik Hamadi - Teater Ah",
		"Nicko Suroso - Baters",
		"M. Ramadhan Maulana - Pasta",
		"Novan Harvian - Terminal 12",
		"M. Bayu Rizqi - Kapastwo",
		"Ebho Ayey - Epigonen",
		"Wonderkid - Epigonen",
		"Firman Triadi - Lampion",
		"Riyadh Januar - Instrument",
		"Satriya G. M - Nuansa"
	],
	"Story of the Year": [
		"Siraman Pitu Sengkala - Kapersonext",
		"Cahaya Yang Menutupi Mata - Saturasi",
		"Guardian of the Galatra - Epigonen X Tetris",
		"Mary Jane - Epigonen X E-Campione",
		"Istana Yang Megah Buat Mama - Epigonen",
		"1 / 3 - Evo Ent. X Saturnus",
		"Raksa - Terminal 12",
		"Situ Bagendit - Pasta",
		"Tua Mendua - Stellar",
		"Waktu - Teater 420",
		"Resonasi - Orion",
		"Titik Terakhir - Besas",
		"Zarrah - Baters",
		"Ruwat Rawat Borobudur - Baters"
	],
	"Judge of the Year": [
		"Tatan Oscar",
		"Yogi Gumilar",
		"Rizki P. Pamungkas",
		"Dike Wicaksono W.",
		"Trismandiat",
		"Argan Hasta N.",
		"Dio Joans",
		"R. I. Kamase",
		"Yusa B. P.",
		"Fajar Rohman R.",
		"R. Wibyatama",
		"Akhmad A. Rozaq",
		"Didit Miladi",
		"Saiful Allaam",
		"Windi Ruswandi"
	],
	"Choreography of the Year": [
		"Aria Gerak",
		"Bima Tari",
		"Candra Nrima",
		"Duta Langkah",
		"Eka Wiraga",
		"Fajar Angguk",
		"Gita Lengo",
		"Hana Tandak",
		"Iwan Nyegor",
		"Joko Golek",
		"Kresna Suling",
		"Lila Gandrung",
		"Maya Gambyong",
		"Nanda Remo",
		"Oka Saman"
	],
	"Production of the Year": [
		"Bubat 1357 - Instrument",
		"Guardian of the Galatra - Epigonen X Tetris",
		"Rumah Yang Megah Buat Mama - Epigonen",
		"The Infinity Loan - Fourtastic",
		"Notifikasi - Powerhouse",
		"Mana Sawah Abah - Potret 19",
		"Situ Bagendit - Pasta",
		"Ingsun - Pasim Star",
		"Lukisan Akhir Sekolah - Nuansa",
		"Mana Rumah Kita - Skater 44",
		"Siapa Yang Gila - Eternal",
		"Zarrah - Baters",
		"Ruwat Rawat Borobudur - Baters"
	],
	"Scenography of the Year": [
		"Arka Panggung",
		"Bima Set",
		"Cendana Sketsa",
		"Damar Rancang",
		"Eka Tata",
		"Fajar Skena",
		"Genta Panggung",
		"Hadi Rancang",
		"Iwan Sketsa",
		"Jati Tata",
		"Karna Panggung",
		"Luki Skena",
		"Marsel Rancang",
		"Nabil Tata",
		"Oka Sketsa"
	]
};
function toCandidateProfile(entry) {
	if (typeof entry !== "string") return entry;
	const [name, ...teamParts] = entry.split(" - ");
	return {
		name,
		team: teamParts.length ? teamParts.join(" - ") : null,
		photo: null,
		description: null
	};
}
var candidatesByCategoryTitle = Object.entries(candidateEntriesByCategoryTitle).reduce((profiles, [title, names]) => {
	profiles[title] = names.map(toCandidateProfile);
	return profiles;
}, {});
/** Daftar kandidat untuk sebuah produk kategori. */
function candidatesFor(product) {
	return candidatesByCategoryTitle[product.title] ?? FALLBACK;
}
// src/components/vote-detail.tsx
function VoteDetail({ product }) {
	const { addLine } = useCart();
	const [candidate, setCandidate] = useState("");
	const [quantity, setQuantity] = useState(1);
	const navigate = useNavigate();
	const variant = product.variants[0];
	const unit = variant?.sale_price_in_cents ?? variant?.price_in_cents ?? 0;
	const candidateList = candidatesFor(product);
	const customFieldId = product.custom_fields[0]?.id;
	const canAdd = Boolean(product.purchasable && variant && candidate && customFieldId);
	const selectedCandidate = candidateList.find((item) => item.name === candidate);
	const addVote = () => {
		if (!variant || !candidate || !customFieldId) return;
		addLine(cartLineFromVariant({
			product,
			variant,
			quantity,
			candidate,
			customFieldId
		}));
		navigate("/cart");
	};
	return /* @__PURE__ */ jsxs("main", {
		className: "detail-page section-rail",
		children: [
			/* @__PURE__ */ jsxs(Link, {
				className: "back-link",
				to: "/#kandidat",
				children: [/* @__PURE__ */ jsx(ArrowLeft, { size: 16 }), " Semua kategori"]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "detail-layout",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "candidate-art detail-art art-0",
					children: [product.image ? /* @__PURE__ */ jsx("img", {
						src: product.image,
						alt: product.title
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("span", {
							className: "art-label",
							children: "PILIH KANDIDATMU"
						}),
						/* @__PURE__ */ jsx("strong", {
							className: "art-title",
							children: product.title
						}),
						/* @__PURE__ */ jsx("span", {
							className: "art-symbol",
							children: /* @__PURE__ */ jsx(ArrowUpRight, {})
						})
					] }), /* @__PURE__ */ jsx("span", {
						className: "candidate-tag",
						children: "KATEGORI"
					})]
				}), /* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("span", {
						className: "eyebrow",
						children: "YOU VOTE. YOU DECIDE."
					}),
					/* @__PURE__ */ jsx("h1", { children: product.title.replace(/^Vote /, "") }),
					/* @__PURE__ */ jsx("p", {
						className: "detail-description",
						children: "Pilih satu kandidat di kategori ini, lalu tentukan jumlah suara. Setiap unit yang dibayar mewakili satu suara untuk kandidat pilihanmu."
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "detail-price",
						children: [voteMoney(unit, variant?.currency_info), /* @__PURE__ */ jsx("small", { children: " / suara" })]
					})
				] })]
			}),
			/* @__PURE__ */ jsxs("fieldset", {
				className: "candidate-field",
				children: [/* @__PURE__ */ jsxs("legend", { children: [
					"Pilih kandidat (",
					candidateList.length,
					" pilihan)"
				] }), /* @__PURE__ */ jsx("div", {
					className: "candidate-picker",
					children: candidateList.map((profile) => /* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "candidate-chip",
						"aria-pressed": candidate === profile.name,
						onClick: () => setCandidate(profile.name),
						children: [/* @__PURE__ */ jsxs("span", {
							className: "candidate-photo",
							children: [profile.photo ? /* @__PURE__ */ jsx("img", {
								src: profile.photo,
								alt: "",
								loading: "lazy"
							}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(UserRound, {
								className: "candidate-photo-icon",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", {
								className: "candidate-photo-label",
								children: "FOTO MENYUSUL"
							})] }), candidate === profile.name && /* @__PURE__ */ jsx("span", {
								className: "candidate-selected",
								children: /* @__PURE__ */ jsx(Check, { size: 15 })
							})]
						}), /* @__PURE__ */ jsxs("span", {
							className: "candidate-chip-copy",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "candidate-name",
									children: profile.name
								}),
								/* @__PURE__ */ jsx("span", {
									className: "candidate-team",
									children: profile.team ?? "Tim belum dicantumkan"
								}),
								/* @__PURE__ */ jsx("span", {
									className: "candidate-description",
									children: profile.description ?? "Profil singkat akan ditambahkan."
								})
							]
						})]
					}, profile.name))
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "vote-controls",
				"aria-label": "Atur jumlah suara",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						className: "quantity-label",
						htmlFor: "detail-quantity",
						children: "Jumlah suara"
					}), /* @__PURE__ */ jsxs("div", {
						className: "quantity-control",
						children: [
							/* @__PURE__ */ jsx("button", {
								"aria-label": "Kurangi suara",
								onClick: () => setQuantity((q) => Math.max(1, q - 1)),
								children: /* @__PURE__ */ jsx(Minus, { size: 15 })
							}),
							/* @__PURE__ */ jsx("input", {
								id: "detail-quantity",
								type: "number",
								min: 1,
								value: quantity,
								onChange: (e) => setQuantity(Math.max(1, Math.floor(Number(e.target.value) || 1)))
							}),
							/* @__PURE__ */ jsx("button", {
								"aria-label": "Tambah suara",
								onClick: () => setQuantity((q) => q + 1),
								children: /* @__PURE__ */ jsx(Plus, { size: 15 })
							})
						]
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "vote-controls-total",
						children: [/* @__PURE__ */ jsx("span", { children: selectedCandidate ? `Dukungan untuk ${selectedCandidate.name}` : "Pilih kandidat dulu" }), /* @__PURE__ */ jsx("strong", { children: voteMoney(unit * quantity, variant?.currency_info) })]
					}),
					/* @__PURE__ */ jsxs("button", {
						className: "button primary",
						disabled: !canAdd,
						onClick: addVote,
						children: [canAdd ? "Tambahkan dukungan" : "Pilih kandidat dulu", /* @__PURE__ */ jsx(ArrowUpRight, { size: 18 })]
					})
				]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "candidate-result",
				children: "Hasil suara belum dipublikasikan oleh penyelenggara."
			}),
			/* @__PURE__ */ jsx("p", {
				className: "fine-print",
				children: "Minimum total checkout Rp15.000. Suara direkap dari pembayaran yang terkonfirmasi, bukan dari keranjang."
			})
		]
	});
}
// src/routes/product.$handle.tsx
var product_$handle_exports = /* @__PURE__ */ __exportAll({
	default: () => product_$handle_default,
	loader: () => loader$5,
	meta: () => meta$3
});
async function loader$5({ params }) {
	try {
		return { product: await getProductByHandle(params.handle) };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) throw new Response("Kategori tidak ditemukan", { status: 404 });
		throw error;
	}
}
function meta$3({ matches, location, loaderData }) {
	const p = loaderData?.product;
	return seo({
		matches,
		location
	}, {
		title: p?.seo.title ?? "Kategori — Kabaret of the Year",
		description: p?.seo.description ?? "Pilih jumlah suara untuk mendukung kategori di Kabaret of the Year.",
		image: p?.seo.image || "https://images.hostinger.com/a68978be-015a-4f35-b556-6355021d5e95/6ea344d5-1cc4-414b-9eae-3dcc2bed1046.png",
		noindex: p?.seo.noindex,
		jsonLd: p ? {
			"@context": "https://schema.org",
			"@type": "Product",
			name: p.title,
			description: p.seo.description,
			offers: {
				"@type": "Offer",
				price: toPriceUnits(p.price_in_cents, p.currency_info),
				priceCurrency: p.currency.toUpperCase()
			}
		} : void 0
	});
}
var product_$handle_default = UNSAFE_withComponentProps(function ProductPage({ loaderData }) {
	return /* @__PURE__ */ jsx(VoteDetail, { product: loaderData.product }, loaderData.product.id);
});
// src/hooks/use-state-reset-on-back.ts
/**
* `useState` that goes back to `initial` when the browser restores the page from
* its back-forward cache, as on Back from the hosted checkout. Use it for a busy
* flag set before `window.location.href = url`: a plain `useState` comes back
* still busy, leaving the button disabled until a reload.
*/
function useStateResetOnBack(initial) {
	const state = useState(initial);
	const [, setValue] = state;
	useEffect(() => {
		const resetOnRestore = (event) => {
			if (event.persisted) setValue(initial);
		};
		window.addEventListener("pageshow", resetOnRestore);
		return () => window.removeEventListener("pageshow", resetOnRestore);
	}, [initial, setValue]);
	return state;
}
// src/hooks/use-ecommerce-checkout.ts
var findShortages = async (lines) => {
	const tracked = lines.filter((line) => line.manageInventory);
	if (!tracked.length) return [];
	const { variants } = await getProductQuantities({
		fields: "inventory_quantity",
		product_ids: [...new Set(tracked.map((line) => line.productId))]
	});
	const stock = new Map(variants.map((variant) => [variant.id, variant.inventory_quantity ?? 0]));
	return tracked.map((line) => ({
		line,
		available: Math.max(0, stock.get(line.variantId) ?? 0)
	})).filter(({ line, available }) => line.quantity > available);
};
/**
* The checkout button's logic: re-checks live stock for tracked variants, then
* hands the cart to the store's hosted checkout and redirects. The cart is left
* intact, because the buyer may come back from `/checkout/cancelled`; only
* `/checkout/success` clears it.
*
*   const checkout = useEcommerceCheckout();
*   <button disabled={!lines.length || checkout.isBusy} onClick={() => checkout.start()}>…</button>
*   {checkout.shortages.map(({ line, available }) => …"only {available} left"…)}
*   <button onClick={checkout.applyAvailableStock}>…</button>
*
* `start` stops with `status` 'error' and fills `shortages` when stock ran out
* since the cart was filled; nothing is charged. Any other failure leaves the
* raw `error` for the page to explain in its own words.
*/
function useEcommerceCheckout() {
	const { lines, setQuantity, removeLine } = useCart();
	const [status, setStatus] = useStateResetOnBack("idle");
	const [shortages, setShortages] = useState([]);
	const [error, setError] = useState(null);
	const start = useCallback(async ({ customer, locale, successPath = "/checkout/success", cancelPath = "/checkout/cancelled" } = {}) => {
		if (!lines.length) return;
		setStatus("checking");
		setShortages([]);
		setError(null);
		try {
			const found = await findShortages(lines);
			if (found.length) {
				setShortages(found);
				setStatus("error");
				return;
			}
			const { url } = await initializeCheckout({
				items: lines.map((line) => ({
					variant_id: line.variantId,
					quantity: line.quantity,
					...line.donationAmountInCents ? { donation_amount: line.donationAmountInCents } : {},
					...line.candidate && line.customFieldId ? { custom_field_values: [{
						custom_field_id: line.customFieldId,
						value: line.candidate
					}] } : {}
				})),
				successUrl: `${window.location.origin}${successPath}`,
				cancelUrl: `${window.location.origin}${cancelPath}`,
				locale,
				customer
			});
			setStatus("redirecting");
			window.location.href = url;
		} catch (checkoutError) {
			setError(checkoutError);
			setStatus("error");
		}
	}, [lines]);
	/** Lowers each short line to what is left, removing sold-out ones, so the buyer can try again. */
	const applyAvailableStock = useCallback(() => {
		shortages.forEach(({ line, available }) => {
			if (available > 0) setQuantity(cartLineKey(line), available);
			else removeLine(cartLineKey(line));
		});
		setShortages([]);
		setStatus("idle");
	}, [
		shortages,
		setQuantity,
		removeLine
	]);
	return {
		start,
		status,
		isBusy: status === "checking" || status === "redirecting",
		shortages,
		error,
		applyAvailableStock
	};
}
// src/components/vote-cart.tsx
function VoteCart() {
	const cart = useCart();
	const checkout = useEcommerceCheckout();
	const minAmount = 15e5;
	const insufficient = cart.totalInCents < minAmount;
	return /* @__PURE__ */ jsxs("main", {
		className: "cart-page section-rail",
		children: [
			/* @__PURE__ */ jsxs(Link, {
				className: "back-link",
				to: "/#kandidat",
				children: [/* @__PURE__ */ jsx(ArrowLeft, { size: 16 }), " Kembali memilih"]
			}),
			/* @__PURE__ */ jsx("span", {
				className: "eyebrow",
				children: "PILIHANMU, DUKUNGANMU"
			}),
			/* @__PURE__ */ jsxs("h1", { children: ["Suara saya", /* @__PURE__ */ jsx("span", { children: "." })] }),
			cart.isLoading ? /* @__PURE__ */ jsx("p", {
				className: "empty-state",
				role: "status",
				children: "Memuat suara Anda…"
			}) : !cart.lines.length ? /* @__PURE__ */ jsxs("div", {
				className: "empty-state",
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Belum ada suara yang dipilih." }),
					/* @__PURE__ */ jsx("p", { children: "Mulai dengan kategori yang ingin kamu dukung." }),
					/* @__PURE__ */ jsxs(Link, {
						className: "button primary",
						to: "/#kandidat",
						children: ["Pilih kategori ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })]
					})
				]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "cart-layout",
				children: [/* @__PURE__ */ jsx("div", {
					className: "cart-items",
					children: cart.lines.map((line) => /* @__PURE__ */ jsxs("article", {
						className: "cart-item",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "cart-number",
								children: /* @__PURE__ */ jsx(CheckGlyph, {})
							}),
							/* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsx("h2", { children: line.title.replace(/^Vote /, "") }),
								line.candidate && /* @__PURE__ */ jsxs("p", {
									className: "cart-candidate",
									children: ["Kandidat: ", line.candidate]
								}),
								/* @__PURE__ */ jsxs("p", { children: [voteMoney(line.priceInCents, line.currencyInfo), " / suara"] })
							] }),
							/* @__PURE__ */ jsxs("div", {
								className: "quantity-control",
								children: [
									/* @__PURE__ */ jsx("button", {
										"aria-label": `Kurangi suara ${line.title}`,
										onClick: () => cart.setQuantity(cartLineKey(line), Math.max(1, line.quantity - 1)),
										children: /* @__PURE__ */ jsx(Minus, { size: 14 })
									}),
									/* @__PURE__ */ jsx("input", {
										"aria-label": `Jumlah suara ${line.title}`,
										type: "number",
										min: 1,
										max: 1e5,
										value: line.quantity,
										onChange: (e) => cart.setQuantity(cartLineKey(line), Math.max(1, Math.min(1e5, Math.floor(Number(e.target.value) || 1))))
									}),
									/* @__PURE__ */ jsx("button", {
										"aria-label": `Tambah suara ${line.title}`,
										onClick: () => cart.setQuantity(cartLineKey(line), line.quantity + 1),
										children: /* @__PURE__ */ jsx(Plus, { size: 14 })
									})
								]
							}),
							/* @__PURE__ */ jsx("strong", { children: voteMoney(line.priceInCents * line.quantity, line.currencyInfo) }),
							/* @__PURE__ */ jsx("button", {
								className: "delete-button",
								"aria-label": `Hapus ${line.title}`,
								onClick: () => cart.removeLine(cartLineKey(line)),
								children: /* @__PURE__ */ jsx(Trash2, { size: 16 })
							})
						]
					}, cartLineKey(line)))
				}), /* @__PURE__ */ jsxs("aside", {
					className: "order-summary",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "eyebrow",
							children: "RINGKASAN DUKUNGAN"
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", { children: "Jumlah suara" }), /* @__PURE__ */ jsx("strong", { children: cart.itemCount })] }),
						/* @__PURE__ */ jsxs("div", {
							className: "summary-total",
							children: [/* @__PURE__ */ jsx("span", { children: "Total" }), /* @__PURE__ */ jsx("strong", { children: voteMoney(cart.totalInCents, cart.currencyInfo) })]
						}),
						insufficient && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
							className: "payment-notice",
							children: [
								"Minimum pembayaran Rp15.000. Tambahkan ",
								Math.ceil((minAmount - cart.totalInCents) / 1e5),
								" suara lagi untuk melanjutkan."
							]
						}), /* @__PURE__ */ jsxs("button", {
							className: "button vote-button",
							onClick: () => {
								const line = cart.lines[0];
								if (line) cart.setQuantity(cartLineKey(line), line.quantity + Math.ceil((minAmount - cart.totalInCents) / line.priceInCents));
							},
							children: ["Lengkapi suara kategori pertama ", /* @__PURE__ */ jsx(Plus, { size: 16 })]
						})] }),
						/* @__PURE__ */ jsxs("button", {
							className: "button primary",
							disabled: insufficient || checkout.isBusy,
							onClick: () => checkout.start({ locale: "id" }),
							children: [checkout.isBusy ? "Menyiapkan pembayaran…" : "Lanjut pembayaran", /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })]
						}),
						Boolean(checkout.error) && /* @__PURE__ */ jsx("p", {
							role: "alert",
							className: "payment-notice",
							children: "Pembayaran belum dapat dimulai. Coba lagi atau pastikan penyelenggara sudah mengaktifkan metode pembayaran."
						}),
						checkout.shortages.length > 0 && /* @__PURE__ */ jsxs("div", {
							role: "alert",
							children: [/* @__PURE__ */ jsx("p", { children: "Beberapa pilihan tidak tersedia dalam jumlah tersebut." }), /* @__PURE__ */ jsx("button", {
								onClick: checkout.applyAvailableStock,
								children: "Sesuaikan jumlah tersedia"
							})]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "fine-print",
							children: [/* @__PURE__ */ jsx(ShieldCheck, { size: 15 }), " Pembayaran dilakukan di checkout terintegrasi. Suara direkap hanya setelah pembayaran terkonfirmasi."]
						})
					]
				})]
			})
		]
	});
}
function CheckGlyph() {
	return /* @__PURE__ */ jsx("span", { children: "✓" });
}
// src/routes/cart.tsx
var cart_exports = /* @__PURE__ */ __exportAll({
	default: () => cart_default,
	meta: () => meta$2
});
function meta$2({ matches, location }) {
	return seo({
		matches,
		location
	}, {
		title: "Suara saya — Kabaret of the Year",
		description: "Atur jumlah dukungan untuk kategori pilihanmu dan lanjutkan ke checkout pembayaran Kabaret of the Year.",
		noindex: true
	});
}
var cart_default = UNSAFE_withComponentProps(function CartPage() {
	return /* @__PURE__ */ jsx(VoteCart, {});
});
// src/components/checkout-result.tsx
function CheckoutResult({ success }) {
	const { clear, isLoading } = useCart();
	useEffect(() => {
		if (success && !isLoading) clear();
	}, [
		success,
		isLoading,
		clear
	]);
	return /* @__PURE__ */ jsxs("main", {
		className: "result-page section-rail",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "result-icon",
				children: success ? /* @__PURE__ */ jsx(Check, { size: 38 }) : /* @__PURE__ */ jsx(ArrowLeft, { size: 38 })
			}),
			/* @__PURE__ */ jsx("span", {
				className: "eyebrow",
				children: success ? "TERIMA KASIH ATAS DUKUNGANMU" : "PEMBAYARAN DIBATALKAN"
			}),
			/* @__PURE__ */ jsx("h1", { children: success ? "Pilihanmu berarti." : "Belum selesai? Tidak apa." }),
			/* @__PURE__ */ jsx("p", { children: success ? "Checkout selesai dan pilihan suara telah dikosongkan dari keranjang. Konfirmasi serta status pembayaran mengikuti catatan pesanan dari penyedia checkout. Penyelenggara hanya menghitung suara dengan pembayaran terkonfirmasi." : "Tidak ada pembayaran yang ditagihkan melalui checkout yang dibatalkan ini. Pilihan suara tetap tersimpan, sehingga kamu bisa melanjutkan kapan saja." }),
			/* @__PURE__ */ jsxs(Link, {
				className: "button primary",
				to: success ? "/" : "/cart",
				children: [success ? "Kembali ke kategori" : "Kembali ke suara saya", /* @__PURE__ */ jsx(ArrowUpRight, { size: 18 })]
			})
		]
	});
}
// src/routes/checkout.success.tsx
var checkout_success_exports = /* @__PURE__ */ __exportAll({
	default: () => checkout_success_default,
	meta: () => meta$1
});
function meta$1({ matches, location }) {
	return seo({
		matches,
		location
	}, {
		title: "Terima kasih — Kabaret of the Year",
		description: "Checkout dukungan Kabaret of the Year selesai. Status pembayaran mengikuti konfirmasi pesanan penyedia pembayaran.",
		noindex: true
	});
}
var checkout_success_default = UNSAFE_withComponentProps(function SuccessPage() {
	return /* @__PURE__ */ jsx(CheckoutResult, { success: true });
});
// src/routes/checkout.cancelled.tsx
var checkout_cancelled_exports = /* @__PURE__ */ __exportAll({
	default: () => checkout_cancelled_default,
	meta: () => meta
});
function meta({ matches, location }) {
	return seo({
		matches,
		location
	}, {
		title: "Pembayaran dibatalkan — Kabaret of the Year",
		description: "Pembayaran dibatalkan. Pilihan suara Kabaret of the Year tetap tersimpan untuk melanjutkan checkout kembali.",
		noindex: true
	});
}
var checkout_cancelled_default = UNSAFE_withComponentProps(function CancelledPage() {
	return /* @__PURE__ */ jsx(CheckoutResult, { success: false });
});
// src/routes/sitemap.xml.ts
var sitemap_xml_exports = /* @__PURE__ */ __exportAll({ loader: () => loader$4 });
var STATIC_PATHS = ["/"];
function escapeXml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&apos;");
}
function toLoc(origin, path) {
	return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
function serializeSitemap(origin, entries) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map((entry) => {
		return `\t<url>\n\t\t<loc>${escapeXml(toLoc(origin, entry.path))}</loc>${entry.lastmod ? `\n\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ""}\n\t</url>`;
	}).join("\n")}\n</urlset>\n`;
}
/**
* Public dynamic URLs (blog posts, PDPs, articles).
* Return `{ path, lastmod }` in the same change that adds a collection.
* Return `[]` only while the site has no public records; clear those URLs
* again in the same change that removes the collection.
*/
async function getDynamicEntries() {
	const entries = /* @__PURE__ */ new Map();
	let offset = 0;
	for (;;) {
		const result = await getProducts({
			exclude_types: "subscription",
			limit: 2e3,
			offset
		});
		for (const product of result.products) if (product.url_handle && !product.seo.noindex) entries.set(product.id, { path: `/product/${product.url_handle}` });
		offset += result.products.length;
		if (!result.products.length || offset >= result.count) break;
	}
	return [...entries.values()];
}
async function loader$4({ request }) {
	const origin = siteOrigin(request);
	const entries = [...STATIC_PATHS.map((path) => ({ path })), ...await getDynamicEntries()];
	return new Response(serializeSitemap(origin, entries), { headers: {
		"Content-Type": "application/xml; charset=utf-8",
		"Cache-Control": "public, max-age=3600"
	} });
}
// src/routes/llms.txt.ts
var llms_txt_exports = /* @__PURE__ */ __exportAll({ loader: () => loader$3 });
async function loader$3() {
	const { products } = await getProducts({
		exclude_types: "subscription",
		limit: 2e3
	});
	return new Response("# Kabaret of the Year\n\nVoting berbayar Rp1.000 per suara. Minimum checkout Rp15.000. Kategori awal adalah contoh; suara direkap penyelenggara dari pesanan dibayar.\n\n## Kategori\n" + products.filter((p) => !p.seo.noindex).map((p) => `- [${p.title}](/product/${p.url_handle}): ${p.seo.description}`).join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
// src/routes/robots.txt.ts
var robots_txt_exports = /* @__PURE__ */ __exportAll({ loader: () => loader$2 });
/**
* Hostinger-provided hosts: the editor sandbox preview, and the domain a site is
* published on before its owner connects one of their own. Neither should reach a
* search index — the site is not on its final URL yet.
*/
var UNPUBLISHED_HOST_SUFFIXES = [
	".app-preview.com",
	".app-preview.io",
	".hostingersite.com",
	".hostingersite.dev"
];
/**
* The assistants and answer engines that fetch a page to answer someone's
* question and cite the site back. They are listed by name, rather than left to
* the wildcard group, so the site's stance on AI access is explicit to anyone —
* or anything — reading the file.
*
* Each vendor splits the work the same way: one crawler builds the index the
* answers are drawn from, another fetches the single page a person just asked
* about. Meta and Amazon both document that second kind as free to skip
* robots.txt, since a human asked for the page — naming them records the site's
* answer, it does not enforce it.
*/
var AI_ANSWER_AGENTS = [
	"OAI-SearchBot",
	"ChatGPT-User",
	"Claude-SearchBot",
	"Claude-User",
	"PerplexityBot",
	"Perplexity-User",
	"DuckAssistBot",
	"MistralAI-User",
	"meta-webindexer",
	"meta-externalfetcher",
	"Amzn-SearchBot",
	"Amzn-User"
];
/**
* Tokens whose meaning is permission to train generative models on the content.
* `Google-Extended` and `Applebot-Extended` are not crawlers and never fetch
* anything — they read robots.txt as a usage licence, so `Disallow: /` is the
* only way to express `ai-train=no` to them. The rest are the crawlers that
* collect training corpora. Most have an answer-engine counterpart above that
* keeps the site citable in exchange; `Bytespider` is last because ByteDance
* runs no answer engine to trade the access for.
*
* Blocking `Google-Extended` also gives up grounding in the Gemini app. Google
* Search, and the AI Overviews built from its index, are unaffected, and
* `Applebot-Extended` works the same way for Siri and Spotlight. `Googlebot`
* and `Applebot` themselves keep their access through the wildcard group, which
* is why neither is named above.
*/
var AI_TRAINING_AGENTS = [
	"GPTBot",
	"ClaudeBot",
	"Google-Extended",
	"Applebot-Extended",
	"meta-externalagent",
	"Amazonbot",
	"Bytespider"
];
/**
* Content signals (contentsignals.org) state what crawlers may do with the
* content once fetched: appear in search results, ground an AI answer, or train
* a model. Search and AI answers are allowed because they bring readers back;
* training is not, which is the default every publisher starts from.
*
* A named group replaces the wildcard group for that agent rather than adding
* to it, so the signal is repeated inside each one — otherwise the agents it is
* aimed at are the only ones that never read it.
*/
var CONTENT_SIGNAL = "Content-Signal: search=yes, ai-input=yes, ai-train=no";
function publishedRules(origin) {
	return [
		"User-agent: *",
		CONTENT_SIGNAL,
		"Allow: /",
		"",
		...AI_ANSWER_AGENTS.flatMap((agent) => [
			`User-agent: ${agent}`,
			CONTENT_SIGNAL,
			"Allow: /",
			""
		]),
		...AI_TRAINING_AGENTS.flatMap((agent) => [
			`User-agent: ${agent}`,
			"Disallow: /",
			""
		]),
		`Sitemap: ${origin}/sitemap.xml`
	];
}
function loader$2({ request }) {
	const origin = siteOrigin(request);
	const { hostname } = new URL(origin);
	const lines = UNPUBLISHED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix)) ? ["User-agent: *", "Disallow: /"] : publishedRules(origin);
	return new Response(`${lines.join("\n")}\n`, { headers: {
		"Content-Type": "text/plain; charset=utf-8",
		"Cache-Control": "public, max-age=3600"
	} });
}
// src/lib/api.server.ts
/**
* Helpers for `/api/*` resource routes: JSON responses, security headers,
* rate limiting, body-size limits, and a single error shape.
*
* Wrap every resource route handler in `withApi`: there is no global middleware
* in this app, so the wrapper is what applies these concerns to a route.
*/
/**
* Applied to API responses only. Page responses must stay untouched, because
* framing and CSP headers break embedding the site in a preview iframe.
* Transport security (HSTS) belongs to the proxy in front of this server.
*
* `Cache-Control: no-store` is defence in depth, not a guarantee: the platform
* edge cache rewrites this header on published domains and caches `/api/*` GET
* responses by URL for all visitors. Per-user or authenticated endpoints must
* therefore be actions (POST) — never GET. Handlers returning public,
* cache-friendly data may override by setting their own Cache-Control
* (existing headers are never overwritten here).
*/
var SECURITY_HEADERS = {
	"Cache-Control": "no-store",
	"Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
	"Cross-Origin-Resource-Policy": "same-origin",
	"Referrer-Policy": "no-referrer",
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "DENY",
	"X-Permitted-Cross-Domain-Policies": "none"
};
var withExtraHeaders = (response, extra) => {
	const headers = new Headers(response.headers);
	for (const [name, value] of Object.entries(extra)) if (!headers.has(name)) headers.set(name, value);
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
};
/** JSON response carrying the API security headers. */
var json = (value, init = {}) => withExtraHeaders(Response.json(value, init), SECURITY_HEADERS);
/** Client-error response — use for input validation, never for server failures. */
var apiError = (status, message) => json({ error: message }, { status });
var serverError = (error) => {
	const isProduction = process.env.NODE_ENV === "production";
	const cause = error instanceof Error ? error : new Error(String(error));
	return json({
		message: "Something went wrong!",
		...!isProduction && { error: {
			name: cause.name,
			message: cause.message,
			stack: cause.stack
		} }
	}, { status: 500 });
};
/** Methods whose responses the edge cache may store and replay to other visitors. */
var SHARED_CACHE_METHODS = /* @__PURE__ */ new Set(["GET", "HEAD"]);
var runHandler = async (handler, args) => {
	const verdict = await consumeRateLimit(clientIdentifier(args.request));
	if (verdict.isLimited) return withExtraHeaders(apiError(429, "Too many requests, please try again later"), rateLimitHeaders(verdict));
	const extraHeaders = SHARED_CACHE_METHODS.has(args.request.method) ? {} : rateLimitHeaders(verdict);
	try {
		const result = await handler(args);
		return withExtraHeaders(result instanceof Response ? withExtraHeaders(result, SECURITY_HEADERS) : json(result ?? null), extraHeaders);
	} catch (error) {
		if (error instanceof Response) return withExtraHeaders(error, extraHeaders);
		logger.error(error instanceof Error ? error.message : error, error instanceof Error ? error.stack : void 0);
		return withExtraHeaders(serverError(error), extraHeaders);
	}
};
/**
* Wraps a resource route `loader` / `action`. Rate limits the caller, adds
* security headers, logs the request, and turns any thrown error into the shared
* 500 shape — so handlers can `throw new Error(...)` instead of building error
* responses. `RateLimit-*` headers go on `action` responses and on the 429 only.
*/
var withApi = (handler) => {
	return async (args) => {
		const startedAt = Date.now();
		const response = await runHandler(handler, args);
		const { pathname } = new URL(args.request.url);
		logger.info(`${args.request.method} ${pathname} ${response.status} ${Date.now() - startedAt}ms`);
		return response;
	};
};
// src/routes/api.health.ts
var api_health_exports = /* @__PURE__ */ __exportAll({
	action: () => action$1,
	loader: () => loader$1
});
var health = withApi(async () => json({ ok: true }));
var loader$1 = health;
var action$1 = health;
// src/routes/api.$.ts
var api_$_exports = /* @__PURE__ */ __exportAll({
	action: () => action,
	loader: () => loader
});
/**
* Unmatched `/api/*` paths answer with JSON instead of React Router's HTML
* error document. More specific `/api/...` routes always win over this one.
*/
var notFound = withApi(async () => apiError(404, "Route not found"));
var loader = notFound;
var action = notFound;
// \0virtual:react-router/server-manifest
var server_manifest_default = {
	"entry": {
		"module": "/assets/entry.client-DzFDIXBu.js",
		"imports": [
			"/assets/rolldown-runtime-BLXQ4ufn.js",
			"/assets/jsx-runtime-DqM_ovoI.js",
			"/assets/_virtual_horizons-runtime-C_MuGB-O.js"
		],
		"css": []
	},
	"routes": {
		"root": {
			"id": "root",
			"parentId": void 0,
			"path": "",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": true,
			"hasErrorBoundary": true,
			"module": "/assets/root-DfPuwdVx.js",
			"imports": [
				"/assets/rolldown-runtime-BLXQ4ufn.js",
				"/assets/jsx-runtime-DqM_ovoI.js",
				"/assets/_virtual_horizons-runtime-C_MuGB-O.js",
				"/assets/arrow-up-right-BFztdGhc.js",
				"/assets/use-ecommerce-cart-CFss-z2I.js",
				"/assets/check-DqVYJwCI.js"
			],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/home": {
			"id": "routes/home",
			"parentId": "root",
			"path": void 0,
			"index": true,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": true,
			"hasErrorBoundary": false,
			"module": "/assets/home-Cgmqolxw.js",
			"imports": [
				"/assets/jsx-runtime-DqM_ovoI.js",
				"/assets/seo-Bjh2fhqD.js",
				"/assets/arrow-up-right-BFztdGhc.js",
				"/assets/check-DqVYJwCI.js",
				"/assets/shield-check-DWK4JubT.js",
				"/assets/vote-money-De_Pcfmg.js",
				"/assets/rolldown-runtime-BLXQ4ufn.js"
			],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/product.$handle": {
			"id": "routes/product.$handle",
			"parentId": "root",
			"path": "product/:handle",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": true,
			"hasErrorBoundary": false,
			"module": "/assets/product._handle-CrSPAhGl.js",
			"imports": [
				"/assets/rolldown-runtime-BLXQ4ufn.js",
				"/assets/jsx-runtime-DqM_ovoI.js",
				"/assets/arrow-up-right-BFztdGhc.js",
				"/assets/seo-Bjh2fhqD.js",
				"/assets/arrow-left-CQAx6HzT.js",
				"/assets/check-DqVYJwCI.js",
				"/assets/plus-CijfnP__.js",
				"/assets/vote-money-De_Pcfmg.js",
				"/assets/use-ecommerce-cart-CFss-z2I.js"
			],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/cart": {
			"id": "routes/cart",
			"parentId": "root",
			"path": "cart",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": false,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": true,
			"hasErrorBoundary": false,
			"module": "/assets/cart-CF6Go5Dp.js",
			"imports": [
				"/assets/rolldown-runtime-BLXQ4ufn.js",
				"/assets/jsx-runtime-DqM_ovoI.js",
				"/assets/seo-Bjh2fhqD.js",
				"/assets/arrow-up-right-BFztdGhc.js",
				"/assets/arrow-left-CQAx6HzT.js",
				"/assets/plus-CijfnP__.js",
				"/assets/shield-check-DWK4JubT.js",
				"/assets/use-ecommerce-cart-CFss-z2I.js",
				"/assets/vote-money-De_Pcfmg.js"
			],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/checkout.success": {
			"id": "routes/checkout.success",
			"parentId": "root",
			"path": "checkout/success",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": false,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": true,
			"hasErrorBoundary": false,
			"module": "/assets/checkout.success-B_SwI9_r.js",
			"imports": [
				"/assets/jsx-runtime-DqM_ovoI.js",
				"/assets/seo-Bjh2fhqD.js",
				"/assets/checkout-result-CTb95rm8.js",
				"/assets/rolldown-runtime-BLXQ4ufn.js",
				"/assets/arrow-up-right-BFztdGhc.js",
				"/assets/check-DqVYJwCI.js",
				"/assets/arrow-left-CQAx6HzT.js",
				"/assets/use-ecommerce-cart-CFss-z2I.js"
			],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/checkout.cancelled": {
			"id": "routes/checkout.cancelled",
			"parentId": "root",
			"path": "checkout/cancelled",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": false,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": true,
			"hasErrorBoundary": false,
			"module": "/assets/checkout.cancelled-Dv_Q0b5G.js",
			"imports": [
				"/assets/jsx-runtime-DqM_ovoI.js",
				"/assets/seo-Bjh2fhqD.js",
				"/assets/checkout-result-CTb95rm8.js",
				"/assets/rolldown-runtime-BLXQ4ufn.js",
				"/assets/arrow-up-right-BFztdGhc.js",
				"/assets/check-DqVYJwCI.js",
				"/assets/arrow-left-CQAx6HzT.js",
				"/assets/use-ecommerce-cart-CFss-z2I.js"
			],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/sitemap.xml": {
			"id": "routes/sitemap.xml",
			"parentId": "root",
			"path": "sitemap.xml",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": false,
			"hasErrorBoundary": false,
			"module": "/assets/sitemap.xml-BvRk9kiK.js",
			"imports": [],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/llms.txt": {
			"id": "routes/llms.txt",
			"parentId": "root",
			"path": "llms.txt",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": false,
			"hasErrorBoundary": false,
			"module": "/assets/llms.txt-BvRk9kiK.js",
			"imports": [],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/robots.txt": {
			"id": "routes/robots.txt",
			"parentId": "root",
			"path": "robots.txt",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": false,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": false,
			"hasErrorBoundary": false,
			"module": "/assets/robots.txt-BvRk9kiK.js",
			"imports": [],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/api.health": {
			"id": "routes/api.health",
			"parentId": "root",
			"path": "api/health",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": true,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": false,
			"hasErrorBoundary": false,
			"module": "/assets/api.health-BvRk9kiK.js",
			"imports": [],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		},
		"routes/api.$": {
			"id": "routes/api.$",
			"parentId": "root",
			"path": "api/*",
			"index": void 0,
			"caseSensitive": void 0,
			"hasAction": true,
			"hasLoader": true,
			"hasClientAction": false,
			"hasClientLoader": false,
			"hasClientMiddleware": false,
			"hasDefaultExport": false,
			"hasErrorBoundary": false,
			"module": "/assets/api._-BvRk9kiK.js",
			"imports": [],
			"css": [],
			"clientActionModule": void 0,
			"clientLoaderModule": void 0,
			"clientMiddlewareModule": void 0,
			"hydrateFallbackModule": void 0
		}
	},
	"url": "/assets/manifest-cf958133.js",
	"version": "cf958133",
	"sri": void 0
};
// \0virtual:react-router/server-build
var server_build_exports = /* @__PURE__ */ __exportAll({
	allowedActionOrigins: () => false,
	assets: () => server_manifest_default,
	assetsBuildDirectory: () => assetsBuildDirectory,
	basename: () => "/",
	entry: () => entry,
	future: () => future,
	isSpaMode: () => false,
	prerender: () => prerender,
	publicPath: () => "/",
	routeDiscovery: () => routeDiscovery,
	routes: () => routes,
	ssr: () => true,
	unstable_apiOnly: () => false,
	unstable_apiServerOrigin: () => void 0
});
var assetsBuildDirectory = "../../dist/apps/web/client";
var basename = "/";
var future = {
	"unstable_customRouteDiscovery": false,
	"unstable_enableNodeReadableStream": false,
	"unstable_optimizeDeps": false
};
var ssr = true;
var unstable_apiOnly = false;
var unstable_apiServerOrigin = void 0;
var isSpaMode = false;
var prerender = [];
var routeDiscovery = {
	"mode": "lazy",
	"manifestPath": "/__manifest"
};
var publicPath = "/";
var entry = { module: entry_server_exports };
var routes = {
	"root": {
		id: "root",
		parentId: void 0,
		path: "",
		index: void 0,
		caseSensitive: void 0,
		module: root_exports
	},
	"routes/home": {
		id: "routes/home",
		parentId: "root",
		path: void 0,
		index: true,
		caseSensitive: void 0,
		module: home_exports
	},
	"routes/product.$handle": {
		id: "routes/product.$handle",
		parentId: "root",
		path: "product/:handle",
		index: void 0,
		caseSensitive: void 0,
		module: product_$handle_exports
	},
	"routes/cart": {
		id: "routes/cart",
		parentId: "root",
		path: "cart",
		index: void 0,
		caseSensitive: void 0,
		module: cart_exports
	},
	"routes/checkout.success": {
		id: "routes/checkout.success",
		parentId: "root",
		path: "checkout/success",
		index: void 0,
		caseSensitive: void 0,
		module: checkout_success_exports
	},
	"routes/checkout.cancelled": {
		id: "routes/checkout.cancelled",
		parentId: "root",
		path: "checkout/cancelled",
		index: void 0,
		caseSensitive: void 0,
		module: checkout_cancelled_exports
	},
	"routes/sitemap.xml": {
		id: "routes/sitemap.xml",
		parentId: "root",
		path: "sitemap.xml",
		index: void 0,
		caseSensitive: void 0,
		module: sitemap_xml_exports
	},
	"routes/llms.txt": {
		id: "routes/llms.txt",
		parentId: "root",
		path: "llms.txt",
		index: void 0,
		caseSensitive: void 0,
		module: llms_txt_exports
	},
	"routes/robots.txt": {
		id: "routes/robots.txt",
		parentId: "root",
		path: "robots.txt",
		index: void 0,
		caseSensitive: void 0,
		module: robots_txt_exports
	},
	"routes/api.health": {
		id: "routes/api.health",
		parentId: "root",
		path: "api/health",
		index: void 0,
		caseSensitive: void 0,
		module: api_health_exports
	},
	"routes/api.$": {
		id: "routes/api.$",
		parentId: "root",
		path: "api/*",
		index: void 0,
		caseSensitive: void 0,
		module: api_$_exports
	}
};
var allowedActionOrigins = false;
export { cartLineKey$1 as a, allowedActionOrigins, server_manifest_default as assets, assetsBuildDirectory, basename, searchProducts as c, entry, future, EcommerceTrackingEvent as i, isSpaMode, trackEcommerceEvent as l, CART_STORAGE_KEY as n, getProductByHandle as o, prerender, publicPath, EcommerceApiError as r, routeDiscovery, routes, getProducts as s, ssr, server_build_exports as t, unstable_apiOnly, unstable_apiServerOrigin };
