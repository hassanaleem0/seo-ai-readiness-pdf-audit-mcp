<?php
/**
 * Plugin Name: APFY SEO & AI Audit Teaser Widget (MIT)
 * Description: Self-hosted buyer-token-only proxy & [apfy_seo_audit] shortcode for APFY-02.
 * Version: 1.1.0
 * License: MIT
 */

if (!defined('ABSPATH')) {
    exit;
}

define('APFY_TEASER_ENDPOINT', 'https://cubepk--seo-ai-readiness-pdf-audit.apify.actor/v1/audit/teaser');
define('APFY_CACHE_TTL_SECS', 21600); // 6 hours
define('APFY_RATE_LIMIT_PER_HOUR', 10);

function apfy_widget_real_ip(): string {
    // Strictly trust CF-Connecting-IP or explicit trusted proxy constant (NEVER spoofable X-Forwarded-For).
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        $ip = trim((string) $_SERVER['HTTP_CF_CONNECTING_IP']);
        if (filter_var($ip, FILTER_VALIDATE_IP)) {
            return $ip;
        }
    }
    if (defined('APFY_TRUSTED_REAL_IP_HEADER') && APFY_TRUSTED_REAL_IP_HEADER !== '') {
        $hdr = 'HTTP_' . strtoupper(str_replace('-', '_', (string) APFY_TRUSTED_REAL_IP_HEADER));
        if (!empty($_SERVER[$hdr]) && filter_var(trim((string) $_SERVER[$hdr]), FILTER_VALIDATE_IP)) {
            return trim((string) $_SERVER[$hdr]);
        }
    }
    $remote = isset($_SERVER['REMOTE_ADDR']) ? trim((string) $_SERVER['REMOTE_ADDR']) : '0.0.0.0';
    return filter_var($remote, FILTER_VALIDATE_IP) ? $remote : '0.0.0.0';
}

function apfy_widget_atomic_rate_limit(string $ip): bool {
    $window = gmdate('YmdH');
    $key = 'apfy_rl_' . hash('sha256', $ip . '|' . $window);
    if (wp_using_ext_object_cache()) {
        wp_cache_add($key, 0, 'apfy_widget', 3600);
        $hits = wp_cache_incr($key, 1, 'apfy_widget');
        return is_int($hits) && $hits <= APFY_RATE_LIMIT_PER_HOUR;
    }
    // Atomic SQL increment fallback in wp_options (avoids read-modify-write race on transients)
    global $wpdb;
    $opt_name = '_transient_' . substr($key, 0, 48);
    $wpdb->query(
        $wpdb->prepare(
            "INSERT INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, '1', 'no') "
            . "ON DUPLICATE KEY UPDATE option_value = CAST(option_value AS UNSIGNED) + 1",
            $opt_name
        )
    );
    $hits = (int) $wpdb->get_var(
        $wpdb->prepare("SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", $opt_name)
    );
    return $hits > 0 && $hits <= APFY_RATE_LIMIT_PER_HOUR;
}

function apfy_widget_verify_turnstile(string $token, string $ip): bool {
    if (!defined('APFY_TURNSTILE_SECRET') || APFY_TURNSTILE_SECRET === '') {
        return true;
    }
    if ($token === '') {
        return false;
    }
    $resp = wp_remote_post('https://challenges.cloudflare.com/turnstile/v0/siteverify', array(
        'timeout' => 8,
        'body' => array(
            'secret' => APFY_TURNSTILE_SECRET,
            'response' => $token,
            'remoteip' => $ip,
        ),
    ));
    if (is_wp_error($resp) || wp_remote_retrieve_response_code($resp) !== 200) {
        return false;
    }
    $data = json_decode((string) wp_remote_retrieve_body($resp), true);
    if (!is_array($data) || empty($data['success'])) {
        return false;
    }
    if (defined('APFY_EXPECTED_TURNSTILE_HOST') && APFY_EXPECTED_TURNSTILE_HOST !== '') {
        if (($data['hostname'] ?? '') !== APFY_EXPECTED_TURNSTILE_HOST) {
            return false;
        }
    }
    return ($data['action'] ?? '') === 'audit';
}

add_action('rest_api_init', function () {
    register_rest_route('apfy-audit/v1', '/teaser', array(
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            if (!defined('APFY_API_TOKEN') || APFY_API_TOKEN === '') {
                return new WP_REST_Response(array('error' => 'Plugin not configured.'), 500);
            }
            $ip = apfy_widget_real_ip();
            if (!apfy_widget_atomic_rate_limit($ip)) {
                return new WP_REST_Response(array('error' => 'Rate limit exceeded.'), 429);
            }
            $params = $req->get_json_params();
            $raw_url = isset($params['targetUrl']) ? trim((string) $params['targetUrl']) : '';
            $turnstile = isset($params['turnstileToken']) ? trim((string) $params['turnstileToken']) : '';
            if ($raw_url === '' || !preg_match('#^https?://#i', $raw_url)) {
                return new WP_REST_Response(array('error' => 'Invalid URL.'), 422);
            }
            if (!apfy_widget_verify_turnstile($turnstile, $ip)) {
                return new WP_REST_Response(array('error' => 'Verification failed.'), 403);
            }

            $cache_key = 'apfy_t_' . substr(hash('sha256', $raw_url), 0, 24);
            $cached = get_transient($cache_key);
            if (is_array($cached)) {
                $cached['cached'] = true;
                return new WP_REST_Response($cached, 200);
            }

            $upstream = wp_remote_post(APFY_TEASER_ENDPOINT, array(
                'timeout' => 15,
                'headers' => array(
                    'Content-Type' => 'application/json',
                    'Authorization' => 'Bearer ' . APFY_API_TOKEN,
                ),
                'body' => wp_json_encode(array('targetUrl' => $raw_url)),
            ));
            if (is_wp_error($upstream) || wp_remote_retrieve_response_code($upstream) !== 200) {
                return new WP_REST_Response(array('error' => 'Audit service temporarily unavailable.'), 502);
            }
            $decoded = json_decode((string) wp_remote_retrieve_body($upstream), true);
            if (!is_array($decoded)) {
                return new WP_REST_Response(array('error' => 'Unexpected upstream response.'), 502);
            }
            set_transient($cache_key, $decoded, APFY_CACHE_TTL_SECS);
            return new WP_REST_Response($decoded, 200);
        },
    ));
});

add_shortcode('apfy_seo_audit', function ($atts) {
    $a = shortcode_atts(array(
        'heading' => 'Instant SEO & AI-Readiness Check',
        'accent' => '#1a73e8',
        'turnstile_sitekey' => '',
        'lead_capture_url' => '',
    ), $atts);
    $proxy_url = esc_url(rest_url('apfy-audit/v1/teaser'));
    $script_url = esc_url(plugin_dir_url(__FILE__) . 'widget.js');
    wp_enqueue_script('apfy-seo-audit-widget', $script_url, array(), '1.1.0', true);
    return sprintf(
        '<apfy-seo-audit-widget heading="%s" accent="%s" proxy-url="%s" turnstile-sitekey="%s" lead-capture-url="%s"></apfy-seo-audit-widget>',
        esc_attr($a['heading']),
        esc_attr($a['accent']),
        $proxy_url,
        esc_attr($a['turnstile_sitekey']),
        esc_url($a['lead_capture_url'])
    );
});
