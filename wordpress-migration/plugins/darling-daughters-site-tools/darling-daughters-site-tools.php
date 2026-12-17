<?php
/**
 * Plugin Name: Darling Daughters Site Tools
 * Description: Staging safeguards, verified business settings, route configuration, public API configuration, website search and accessibility preferences.
 * Version: 0.2.0
 * Author: Darling Daughters
 * Text Domain: darling-daughters-site-tools
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'DD_SITE_TOOLS_VERSION', '0.2.0' );
define( 'DD_SITE_TOOLS_FILE', __FILE__ );
define( 'DD_SITE_TOOLS_DIR', plugin_dir_path( __FILE__ ) );
define( 'DD_SITE_TOOLS_URL', plugin_dir_url( __FILE__ ) );

function dd_site_tools_defaults() {
	return array(
		'staging_enabled'   => '1',
		'search_enabled'    => '0',
		'accessibility_enabled' => '0',
		'forms_enabled'     => '0',
		'phone_display'     => '1800 244 449',
		'phone_href'        => '1800244449',
		'public_email'      => 'info@darlingdaughterscare.com.au',
		'notification_email'=> 'hello@darlingdaughterscare.com.au',
		'legal_entity'      => 'Renee Support Services Pty Ltd',
		'abn'               => 'ABN 90 664 036 113',
		'ndis_registration' => '4050130727',
		'address'           => "Office 121\n135 Bamfield Road\nHeidelberg Heights VIC 3081",
		'business_hours'    => "Care services: 24 hours every day\nOffice: Mon–Fri, 9:00am–5:00pm\nSat–Sun: Closed",
		'api_base_url'      => '',
		'routes'            => array(),
	);
}

function dd_site_tools_options() {
	$options = get_option( 'dd_site_tools', array() );
	return wp_parse_args( is_array( $options ) ? $options : array(), dd_site_tools_defaults() );
}

function dd_site_tools_option( $key, $default = '' ) {
	$options = dd_site_tools_options();
	return isset( $options[ $key ] ) ? $options[ $key ] : $default;
}

function dd_site_tools_route_keys() {
	return array(
		'home' => 'Home', 'services' => 'Services', 'ndis' => 'NDIS overview', 'ndisSupport' => 'Individual NDIS support',
		'supportAtHome' => 'Support at Home', 'personalCare' => 'Personal care', 'communityAccess' => 'Community access',
		'supportCoordination' => 'Support coordination', 'capacityBuilding' => 'Capacity building', 'supportedLiving' => 'Supported living',
		'householdSupport' => 'Household support', 'nursingCare' => 'Nursing care', 'agedCare' => 'In-home aged care',
		'sda' => 'SDA housing partners', 'locations' => 'Locations', 'resources' => 'Resources and FAQs', 'contact' => 'Contact',
		'referral' => 'NDIS referral', 'privacy' => 'Privacy Policy', 'terms' => 'Terms & Conditions',
	);
}

function dd_site_tools_route( $key ) {
	$routes = dd_site_tools_option( 'routes', array() );
	return isset( $routes[ $key ] ) ? $routes[ $key ] : '';
}

function dd_site_tools_staging_enabled() {
	return '1' === (string) dd_site_tools_option( 'staging_enabled', '1' );
}

function dd_site_tools_phone_href() {
	$number = preg_replace( '/[^0-9+]/', '', (string) dd_site_tools_option( 'phone_href', '1800244449' ) );
	return 'tel:' . $number;
}

function dd_site_tools_routes_complete() {
	$routes = dd_site_tools_option( 'routes', array() );
	foreach ( dd_site_tools_route_keys() as $key => $label ) {
		if ( in_array( $key, array( 'privacy', 'terms' ), true ) ) {
			continue;
		}
		if ( empty( $routes[ $key ] ) ) {
			return false;
		}
	}
	return true;
}

function dd_site_tools_sanitise_options( $input ) {
	$defaults = dd_site_tools_defaults();
	$clean    = $defaults;
	$input    = is_array( $input ) ? $input : array();
	$clean['staging_enabled']    = empty( $input['staging_enabled'] ) ? '0' : '1';
	$clean['search_enabled']     = empty( $input['search_enabled'] ) ? '0' : '1';
	$clean['accessibility_enabled'] = empty( $input['accessibility_enabled'] ) ? '0' : '1';
	$clean['forms_enabled']      = empty( $input['forms_enabled'] ) ? '0' : '1';
	$clean['phone_display']      = sanitize_text_field( $input['phone_display'] ?? $defaults['phone_display'] );
	$clean['phone_href']         = preg_replace( '/[^0-9+]/', '', (string) ( $input['phone_href'] ?? $defaults['phone_href'] ) );
	$clean['public_email']       = sanitize_email( $input['public_email'] ?? $defaults['public_email'] );
	$clean['notification_email'] = sanitize_email( $input['notification_email'] ?? $defaults['notification_email'] );
	$clean['legal_entity']       = sanitize_text_field( $input['legal_entity'] ?? $defaults['legal_entity'] );
	$clean['abn']                = sanitize_text_field( $input['abn'] ?? $defaults['abn'] );
	$clean['ndis_registration']  = sanitize_text_field( $input['ndis_registration'] ?? $defaults['ndis_registration'] );
	$clean['address']            = sanitize_textarea_field( $input['address'] ?? $defaults['address'] );
	$clean['business_hours']     = sanitize_textarea_field( $input['business_hours'] ?? $defaults['business_hours'] );
	$api_url = esc_url_raw( trim( (string) ( $input['api_base_url'] ?? '' ) ) );
	if ( $api_url && 0 !== strpos( $api_url, 'https://' ) ) {
		add_settings_error( 'dd_site_tools', 'dd_api_https', __( 'The public API base URL must use HTTPS.', 'darling-daughters-site-tools' ) );
		$api_url = '';
	}
	$clean['api_base_url'] = untrailingslashit( $api_url );
	$clean['routes']       = array();
	$submitted_routes      = isset( $input['routes'] ) && is_array( $input['routes'] ) ? $input['routes'] : array();
	foreach ( dd_site_tools_route_keys() as $key => $label ) {
		$url = esc_url_raw( trim( (string) ( $submitted_routes[ $key ] ?? '' ) ) );
		if ( $url ) {
			$clean['routes'][ $key ] = $url;
		}
	}
	return $clean;
}

function dd_site_tools_register_settings() {
	register_setting( 'dd_site_tools_group', 'dd_site_tools', array( 'sanitize_callback' => 'dd_site_tools_sanitise_options' ) );
}
add_action( 'admin_init', 'dd_site_tools_register_settings' );

function dd_site_tools_add_settings_page() {
	add_options_page( __( 'Darling Daughters', 'darling-daughters-site-tools' ), __( 'Darling Daughters', 'darling-daughters-site-tools' ), 'manage_options', 'darling-daughters', 'dd_site_tools_render_settings_page' );
}
add_action( 'admin_menu', 'dd_site_tools_add_settings_page' );

function dd_site_tools_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$options = dd_site_tools_options();
	?>
	<div class="wrap"><h1><?php esc_html_e( 'Darling Daughters site settings', 'darling-daughters-site-tools' ); ?></h1>
	<p><?php esc_html_e( 'Configure staging safeguards, verified business details, public page routes and the browser-visible API hostname. Never enter Power Automate URLs or shared secrets here.', 'darling-daughters-site-tools' ); ?></p>
	<?php settings_errors( 'dd_site_tools' ); ?>
	<form method="post" action="options.php"><?php settings_fields( 'dd_site_tools_group' ); ?>
	<h2><?php esc_html_e( 'Release safeguards', 'darling-daughters-site-tools' ); ?></h2>
	<table class="form-table"><tr><th scope="row"><?php esc_html_e( 'Staging safeguards', 'darling-daughters-site-tools' ); ?></th><td><label><input type="checkbox" name="dd_site_tools[staging_enabled]" value="1" <?php checked( $options['staging_enabled'], '1' ); ?>> <?php esc_html_e( 'Show staging warning and block search indexing', 'darling-daughters-site-tools' ); ?></label></td></tr>
	<tr><th scope="row"><?php esc_html_e( 'Website search', 'darling-daughters-site-tools' ); ?></th><td><label><input type="checkbox" name="dd_site_tools[search_enabled]" value="1" <?php checked( $options['search_enabled'], '1' ); ?>> <?php esc_html_e( 'Enable only after every required route below is verified', 'darling-daughters-site-tools' ); ?></label></td></tr>
	<tr><th scope="row"><?php esc_html_e( 'Accessibility menu', 'darling-daughters-site-tools' ); ?></th><td><label><input type="checkbox" name="dd_site_tools[accessibility_enabled]" value="1" <?php checked( $options['accessibility_enabled'], '1' ); ?>> <?php esc_html_e( 'Enable the reviewed self-hosted preference menu after staging accessibility and privacy checks', 'darling-daughters-site-tools' ); ?></label></td></tr>
	<tr><th scope="row"><?php esc_html_e( 'Forms integration', 'darling-daughters-site-tools' ); ?></th><td><label><input type="checkbox" name="dd_site_tools[forms_enabled]" value="1" <?php checked( $options['forms_enabled'], '1' ); ?>> <?php esc_html_e( 'Expose the configured public API endpoints to approved frontend code', 'darling-daughters-site-tools' ); ?></label></td></tr></table>
	<h2><?php esc_html_e( 'Verified business details', 'darling-daughters-site-tools' ); ?></h2><table class="form-table">
	<?php dd_site_tools_text_row( 'phone_display', 'Phone display', $options ); dd_site_tools_text_row( 'phone_href', 'Phone digits', $options ); dd_site_tools_text_row( 'public_email', 'Public email', $options, 'email' ); dd_site_tools_text_row( 'notification_email', 'Form notification email', $options, 'email' ); dd_site_tools_text_row( 'legal_entity', 'Legal entity', $options ); dd_site_tools_text_row( 'abn', 'ABN', $options ); dd_site_tools_text_row( 'ndis_registration', 'NDIS registration', $options ); dd_site_tools_textarea_row( 'address', 'Address', $options ); dd_site_tools_textarea_row( 'business_hours', 'Business hours', $options ); ?>
	</table><h2><?php esc_html_e( 'Forms API', 'darling-daughters-site-tools' ); ?></h2><table class="form-table"><?php dd_site_tools_text_row( 'api_base_url', 'Public HTTPS API base URL', $options, 'url', 'Example: https://api.darlingdaughterscare.com.au' ); ?></table>
	<h2><?php esc_html_e( 'Verified WordPress routes', 'darling-daughters-site-tools' ); ?></h2><p><?php esc_html_e( 'Enter final published WordPress URLs. Do not copy local .html filenames.', 'darling-daughters-site-tools' ); ?></p><table class="form-table">
	<?php foreach ( dd_site_tools_route_keys() as $key => $label ) : ?><tr><th scope="row"><label for="dd-route-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $label ); ?></label></th><td><input class="regular-text code" id="dd-route-<?php echo esc_attr( $key ); ?>" type="url" name="dd_site_tools[routes][<?php echo esc_attr( $key ); ?>]" value="<?php echo esc_attr( $options['routes'][ $key ] ?? '' ); ?>"></td></tr><?php endforeach; ?>
	</table><?php submit_button(); ?></form></div>
	<?php
}

function dd_site_tools_text_row( $key, $label, $options, $type = 'text', $description = '' ) {
	?><tr><th scope="row"><label for="dd-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $label ); ?></label></th><td><input class="regular-text" id="dd-<?php echo esc_attr( $key ); ?>" type="<?php echo esc_attr( $type ); ?>" name="dd_site_tools[<?php echo esc_attr( $key ); ?>]" value="<?php echo esc_attr( $options[ $key ] ?? '' ); ?>"><?php if ( $description ) : ?><p class="description"><?php echo esc_html( $description ); ?></p><?php endif; ?></td></tr><?php
}

function dd_site_tools_textarea_row( $key, $label, $options ) {
	?><tr><th scope="row"><label for="dd-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $label ); ?></label></th><td><textarea class="large-text" rows="4" id="dd-<?php echo esc_attr( $key ); ?>" name="dd_site_tools[<?php echo esc_attr( $key ); ?>]"><?php echo esc_textarea( $options[ $key ] ?? '' ); ?></textarea></td></tr><?php
}

function dd_site_tools_block_indexing() {
	if ( ! dd_site_tools_staging_enabled() || is_admin() ) {
		return;
	}
	header( 'X-Robots-Tag: noindex, nofollow, noarchive', true );
}
add_action( 'send_headers', 'dd_site_tools_block_indexing' );

function dd_site_tools_robots_meta( $robots ) {
	if ( dd_site_tools_staging_enabled() ) {
		$robots['noindex']   = true;
		$robots['nofollow']  = true;
		$robots['noarchive'] = true;
	}
	return $robots;
}
add_filter( 'wp_robots', 'dd_site_tools_robots_meta' );

function dd_site_tools_public_config() {
	$config = array(
		'formsEnabled' => false,
		'contactEndpoint' => '',
		'referralEndpoint' => '',
	);
	$api = dd_site_tools_option( 'api_base_url', '' );
	if ( '1' === (string) dd_site_tools_option( 'forms_enabled', '0' ) && $api && 0 === strpos( $api, 'https://' ) ) {
		$config['formsEnabled']     = true;
		$config['contactEndpoint']  = $api . '/api/contact';
		$config['referralEndpoint'] = $api . '/api/referrals';
	}
	return $config;
}

function dd_site_tools_enqueue_public_assets() {
	$config = dd_site_tools_public_config();
	wp_enqueue_script( 'dd-public-config', DD_SITE_TOOLS_URL . 'assets/site-config.js', array(), DD_SITE_TOOLS_VERSION, true );
	wp_add_inline_script( 'dd-public-config', 'window.DarlingDaughtersSiteConfig = ' . wp_json_encode( $config ) . ';', 'before' );

	if ( '1' === (string) dd_site_tools_option( 'accessibility_enabled', '0' ) ) {
		$asset_base = DD_SITE_TOOLS_URL . 'assets/vendor/accessible-web-widget/v1.8.0';
		wp_enqueue_script( 'dd-accessibility-config', DD_SITE_TOOLS_URL . 'assets/accessibility-widget.js', array(), DD_SITE_TOOLS_VERSION, true );
		wp_add_inline_script( 'dd-accessibility-config', 'window.DarlingDaughtersAccessibilityConfig = ' . wp_json_encode( array(
			'assetBase'       => $asset_base,
			'loadVendor'      => false,
			'vendorScriptUrl' => $asset_base . '/accessible-web-widget.min.js',
		) ) . ';', 'before' );
		wp_enqueue_script( 'dd-accessibility-widget', $asset_base . '/accessible-web-widget.min.js', array( 'dd-accessibility-config' ), '1.8.0', true );
	}

	if ( '1' !== (string) dd_site_tools_option( 'search_enabled', '0' ) || ! dd_site_tools_routes_complete() ) {
		return;
	}
	$routes = dd_site_tools_option( 'routes', array() );
	wp_enqueue_style( 'dd-search-assistant', DD_SITE_TOOLS_URL . 'assets/search-assistant.css', array(), DD_SITE_TOOLS_VERSION );
	wp_enqueue_script( 'dd-search-assistant', DD_SITE_TOOLS_URL . 'assets/search-assistant.js', array(), DD_SITE_TOOLS_VERSION, true );
	wp_add_inline_script( 'dd-search-assistant', 'window.DarlingDaughtersSearchConfig = ' . wp_json_encode( array( 'routes' => $routes ) ) . ';', 'before' );
}
add_action( 'wp_enqueue_scripts', 'dd_site_tools_enqueue_public_assets', 30 );

function dd_site_tools_search_mount() {
	if ( is_admin() || is_preview() || '1' !== (string) dd_site_tools_option( 'search_enabled', '0' ) || ! dd_site_tools_routes_complete() ) {
		return;
	}
	echo '<div data-search-assistant></div>';
}
add_action( 'wp_footer', 'dd_site_tools_search_mount', 5 );

function dd_site_tools_admin_notices() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	if ( '1' === (string) dd_site_tools_option( 'search_enabled', '0' ) && ! dd_site_tools_routes_complete() ) {
		echo '<div class="notice notice-error"><p>' . esc_html__( 'Darling Daughters website search is enabled but required routes are incomplete. Search remains unavailable until all required routes are configured.', 'darling-daughters-site-tools' ) . '</p></div>';
	}
	if ( '1' === (string) dd_site_tools_option( 'forms_enabled', '0' ) && ! dd_site_tools_option( 'api_base_url', '' ) ) {
		echo '<div class="notice notice-error"><p>' . esc_html__( 'Darling Daughters forms integration is enabled but no valid HTTPS API base URL is configured. Browser form delivery remains disabled.', 'darling-daughters-site-tools' ) . '</p></div>';
	}
}
add_action( 'admin_notices', 'dd_site_tools_admin_notices' );
