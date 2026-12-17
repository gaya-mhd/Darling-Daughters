<?php
/**
 * Site header.
 *
 * @package DarlingDaughters
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="dd-skip-link" href="#dd-main"><?php esc_html_e( 'Skip to main content', 'darling-daughters' ); ?></a>
<?php if ( function_exists( 'dd_site_tools_staging_enabled' ) && dd_site_tools_staging_enabled() ) : ?>
	<div class="dd-staging-bar" role="status"><strong><?php esc_html_e( 'Private WordPress staging site', 'darling-daughters' ); ?></strong><span><?php esc_html_e( 'Synthetic data only · Not approved for production', 'darling-daughters' ); ?></span></div>
<?php endif; ?>
<header class="dd-site-header">
	<div class="dd-container dd-header-inner">
		<a class="dd-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
			<?php if ( has_custom_logo() ) : ?>
				<?php echo wp_get_attachment_image( get_theme_mod( 'custom_logo' ), 'full', false, array( 'alt' => get_bloginfo( 'name' ) ) ); ?>
			<?php else : ?>
				<?php bloginfo( 'name' ); ?>
			<?php endif; ?>
		</a>
		<button class="dd-menu-toggle" type="button" aria-expanded="false" aria-controls="dd-primary-nav" data-dd-menu-toggle>
			<span></span><span></span><span></span><span class="dd-screen-reader-text" data-dd-menu-label><?php esc_html_e( 'Open menu', 'darling-daughters' ); ?></span>
		</button>
		<nav id="dd-primary-nav" class="dd-primary-nav" aria-label="<?php esc_attr_e( 'Primary navigation', 'darling-daughters' ); ?>" data-dd-navigation>
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'fallback_cb'    => 'dd_theme_fallback_menu',
					'depth'          => 2,
				)
			);
			?>
		</nav>
		<div class="dd-header-actions">
			<?php if ( function_exists( 'dd_site_tools_phone_href' ) ) : ?><a class="dd-phone-link" href="<?php echo esc_url( dd_site_tools_phone_href() ); ?>"><?php echo esc_html( dd_site_tools_option( 'phone_display', '1800 244 449' ) ); ?></a><?php endif; ?>
			<?php if ( function_exists( 'dd_site_tools_route' ) && dd_site_tools_route( 'referral' ) ) : ?><a class="dd-button dd-button-small" href="<?php echo esc_url( dd_site_tools_route( 'referral' ) ); ?>"><?php esc_html_e( 'Make a referral', 'darling-daughters' ); ?></a><?php endif; ?>
		</div>
	</div>
</header>
<main id="dd-main">
