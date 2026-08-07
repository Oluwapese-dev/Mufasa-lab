import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'login_screen.dart';
import 'dashboard_screen.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({Key? key}) : super(key: key);

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();

    // Setup heartbeat animation
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1000),
    )..repeat(reverse: true);

    _scaleAnimation = Tween<double>(begin: 1.0, end: 1.15).animate(
      CurvedAnimation(
        parent: _animationController,
        curve: Curves.easeInOutBack,
      ),
    );

    _checkAuth();
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  Future<void> _checkAuth() async {
    // Keep splash screen visible for at least 2.5 seconds to show the animation
    await Future.delayed(const Duration(milliseconds: 2500));
    if (!mounted) return;

    // If another route was pushed on top (e.g. deep link or web refresh to a specific URL),
    // don't hijack the navigation.
    if (!ModalRoute.of(context)!.isCurrent) return;

    final session = Supabase.instance.client.auth.currentSession;
    if (session != null) {
      bool isInternal = true;
      try {
        final profileRes =
            await Supabase.instance.client
                .from('staff_profiles')
                .select('role, logistics_partner_id')
                .eq('id', session.user.id)
                .maybeSingle();
        if (profileRes != null) {
          final role = profileRes['role'];
          final partnerId = profileRes['logistics_partner_id'];
          if (role == 'PARTNER_USER' ||
              role == 'HUB_MANAGER' ||
              partnerId != null) {
            isInternal = false;
          }
        }
      } catch (_) {}

      if (!mounted) return;
      if (isInternal) {
        Navigator.of(context).pushReplacement(
          PageRouteBuilder(
            pageBuilder: (_, __, ___) => const DashboardScreen(),
            transitionsBuilder:
                (_, animation, __, child) =>
                    FadeTransition(opacity: animation, child: child),
            transitionDuration: const Duration(milliseconds: 800),
          ),
        );
      } else {
        Navigator.of(context).pushReplacementNamed('/my_deliveries');
      }
    } else {
      Navigator.of(context).pushReplacement(
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => const LoginScreen(),
          transitionsBuilder:
              (_, animation, __, child) =>
                  FadeTransition(opacity: animation, child: child),
          transitionDuration: const Duration(milliseconds: 800),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          image: DecorationImage(
            image: const AssetImage('assets/splash.png'),
            fit: BoxFit.cover,
            colorFilter: ColorFilter.mode(
              const Color(0xFF10B981), // Solid green
              BlendMode
                  .color, // Keeps the design details but changes hue to green
            ),
          ),
        ),
        child: Container(
          // Adding a dark overlay to make sure the white logo pops
          color: Colors.black.withOpacity(0.4),
          child: Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                ScaleTransition(
                  scale: _scaleAnimation,
                  child: Image.asset(
                    'assets/logo_white.png',
                    width: 360,
                    height: 360,
                  ),
                ),
                const SizedBox(height: 40),
                const CircularProgressIndicator(
                  color: Colors.white,
                  strokeWidth: 3,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
