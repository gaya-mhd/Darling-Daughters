<?php
/**
 * Default content template.
 *
 * @package DarlingDaughters
 */

get_header();
?>
<div class="dd-content-shell">
	<?php if ( have_posts() ) : ?>
		<?php while ( have_posts() ) : the_post(); ?>
			<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
				<?php if ( ! is_front_page() ) : ?><h1><?php the_title(); ?></h1><?php endif; ?>
				<?php the_content(); ?>
			</article>
		<?php endwhile; ?>
	<?php else : ?>
		<h1><?php esc_html_e( 'Content not found', 'darling-daughters' ); ?></h1>
	<?php endif; ?>
</div>
<?php
get_footer();
