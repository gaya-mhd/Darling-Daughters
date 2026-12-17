<?php
/**
 * Darling Daughters Astra child-theme setup.
 *
 * @package DarlingDaughters
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'DD_THEME_VERSION', '0.1.0' );

if ( ! function_exists( 'dd_site_tools_option' ) ) {
	function dd_site_tools_option( $key, $default = '' ) {
		return $default;
	}
}

if ( ! function_exists( 'dd_site_tools_route' ) ) {
	function dd_site_tools_route( $key ) {
		return '';
	}
}

if ( ! function_exists( 'dd_site_tools_staging_enabled' ) ) {
	function dd_site_tools_staging_enabled() {
		return true;
	}
}

if ( ! function_exists( 'dd_site_tools_phone_href' ) ) {
	function dd_site_tools_phone_href() {
		return 'tel:1800244449';
	}
}

function dd_theme_setup() {
	load_child_theme_textdomain( 'darling-daughters', get_stylesheet_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 140,
			'width'       => 320,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);
	register_nav_menus(
		array(
			'primary' => __( 'Darling Daughters primary menu', 'darling-daughters' ),
			'footer'  => __( 'Darling Daughters footer menu', 'darling-daughters' ),
		)
	);
}
add_action( 'after_setup_theme', 'dd_theme_setup' );

function dd_theme_asset_version( $relative_path ) {
	$path = get_stylesheet_directory() . $relative_path;
	return file_exists( $path ) ? (string) filemtime( $path ) : DD_THEME_VERSION;
}

function dd_theme_enqueue_assets() {
	wp_enqueue_style( 'astra-parent', get_template_directory_uri() . '/style.css', array(), wp_get_theme( 'astra' )->get( 'Version' ) );
	wp_enqueue_style( 'dd-fonts', 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap', array(), null );
	wp_enqueue_style( 'dd-theme', get_stylesheet_uri(), array( 'astra-parent', 'dd-fonts' ), dd_theme_asset_version( '/style.css' ) );
	wp_enqueue_script( 'dd-navigation', get_stylesheet_directory_uri() . '/assets/js/navigation.js', array(), dd_theme_asset_version( '/assets/js/navigation.js' ), true );
}
add_action( 'wp_enqueue_scripts', 'dd_theme_enqueue_assets', 20 );

function dd_theme_body_classes( $classes ) {
	$classes[] = 'dd-wordpress-site';
	if ( function_exists( 'dd_site_tools_staging_enabled' ) && dd_site_tools_staging_enabled() ) {
		$classes[] = 'dd-staging-enabled';
	}
	return $classes;
}
add_filter( 'body_class', 'dd_theme_body_classes' );

function dd_theme_fallback_menu() {
	if ( current_user_can( 'edit_theme_options' ) ) {
		echo '<ul class="menu"><li><a href="' . esc_url( admin_url( 'nav-menus.php' ) ) . '">' . esc_html__( 'Assign the primary menu', 'darling-daughters' ) . '</a></li></ul>';
	}
}
