<?php
/**
 * Site footer.
 *
 * @package DarlingDaughters
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
</main>
<footer class="dd-site-footer">
	<div class="dd-container dd-footer-grid">
		<section><h2><?php echo esc_html( get_bloginfo( 'name' ) ); ?></h2><p><?php echo esc_html( dd_site_tools_option( 'legal_entity', 'Renee Support Services Pty Ltd' ) ); ?><br><?php echo esc_html( dd_site_tools_option( 'abn', 'ABN 90 664 036 113' ) ); ?></p><p><strong><?php esc_html_e( 'NDIS registration', 'darling-daughters' ); ?></strong><br><?php echo esc_html( dd_site_tools_option( 'ndis_registration', '4050130727' ) ); ?></p></section>
		<nav aria-label="<?php esc_attr_e( 'Footer navigation', 'darling-daughters' ); ?>"><h2><?php esc_html_e( 'Explore', 'darling-daughters' ); ?></h2><?php wp_nav_menu( array( 'theme_location' => 'footer', 'container' => false, 'menu_class' => 'dd-footer-menu', 'fallback_cb' => false, 'depth' => 1 ) ); ?></nav>
		<section><h2><?php esc_html_e( 'Contact us', 'darling-daughters' ); ?></h2><h3><?php esc_html_e( 'Phone', 'darling-daughters' ); ?></h3><a href="<?php echo esc_url( dd_site_tools_phone_href() ); ?>"><?php echo esc_html( dd_site_tools_option( 'phone_display', '1800 244 449' ) ); ?></a><h3><?php esc_html_e( 'Email', 'darling-daughters' ); ?></h3><a href="mailto:<?php echo esc_attr( antispambot( dd_site_tools_option( 'public_email', 'info@darlingdaughterscare.com.au' ) ) ); ?>"><?php echo esc_html( antispambot( dd_site_tools_option( 'public_email', 'info@darlingdaughterscare.com.au' ) ) ); ?></a><h3><?php esc_html_e( 'Address', 'darling-daughters' ); ?></h3><p><?php echo nl2br( esc_html( dd_site_tools_option( 'address', "Office 121\n135 Bamfield Road\nHeidelberg Heights VIC 3081" ) ) ); ?></p></section>
		<section><h2><?php esc_html_e( 'Business hours', 'darling-daughters' ); ?></h2><p><?php echo nl2br( esc_html( dd_site_tools_option( 'business_hours', "Care services: 24 hours every day\nOffice: Mon–Fri, 9:00am–5:00pm" ) ) ); ?></p><?php if ( dd_site_tools_route( 'privacy' ) ) : ?><a href="<?php echo esc_url( dd_site_tools_route( 'privacy' ) ); ?>"><?php esc_html_e( 'Privacy Policy', 'darling-daughters' ); ?></a><?php endif; ?><?php if ( dd_site_tools_route( 'terms' ) ) : ?><a href="<?php echo esc_url( dd_site_tools_route( 'terms' ) ); ?>"><?php esc_html_e( 'Terms & Conditions', 'darling-daughters' ); ?></a><?php endif; ?></section>
	</div>
	<div class="dd-footer-bottom"><div class="dd-container"><span><?php echo esc_html( sprintf( __( 'Copyright © %1$s %2$s. All rights reserved.', 'darling-daughters' ), gmdate( 'Y' ), get_bloginfo( 'name' ) ) ); ?></span><?php if ( dd_site_tools_staging_enabled() ) : ?><span><?php esc_html_e( 'Private staging prototype', 'darling-daughters' ); ?></span><?php endif; ?></div></div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
