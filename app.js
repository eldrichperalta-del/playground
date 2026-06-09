// 1. Define your project keys
const SUPABASE_URL = "https://xthamkgwieujfbogbhgb.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0aGFta2d3aWV1amZib2diaGdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MzUyNzUsImV4cCI6MjA5NjQxMTI3NX0.Owrobs9sWsWp3h3xsx4EdwquVxEbmD4Lo5X51mSHn_o";

// 2. Safely reuse the global window namespace (Notice: NO 'const' or 'let' here!)
supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Force the engine to look up variables AFTER structural components are parsed completely
document.addEventListener('DOMContentLoaded', () => {

    // Main Element Selection Definitions
    const loginView = document.getElementById('loginView');
    const signUpView = document.getElementById('signUpView');
    const loginForm = document.getElementById('loginForm');
    const signUpForm = document.getElementById('signUpForm');
    const errorMsg = document.getElementById('errorMsg');
    const successMsg = document.getElementById('successMsg');

    // Password Component Selection Definitions
    const toggleLoginPassword = document.getElementById('toggleLoginPassword');
    const loginPassword = document.getElementById('loginPassword');
    const toggleSignUpPassword = document.getElementById('toggleSignUpPassword');
    const signUpPassword = document.getElementById('signUpPassword');


    // --- PASSWORD VISIBILITY SWITCH MECHANICS ---
    if (toggleLoginPassword && loginPassword) {
        toggleLoginPassword.addEventListener('change', function() {
            loginPassword.type = this.checked ? 'text' : 'password';
        });
    }

    if (toggleSignUpPassword && signUpPassword) {
        toggleSignUpPassword.addEventListener('change', function() {
            signUpPassword.type = this.checked ? 'text' : 'password';
        });
    }


    // --- ROUTER VIEW SWITCH TOGGLES ---
    document.getElementById('toSignUp').addEventListener('click', () => { switchViews(signUpView, loginView); });
    document.getElementById('toLogin').addEventListener('click', () => { switchViews(loginView, signUpView); });

    function switchViews(show, hide) {
        show.classList.remove('hidden');
        hide.classList.add('hidden');
        errorMsg.style.display = 'none';
        successMsg.style.display = 'none';
    }


    // --- SUBMIT COMPONENT: TRAINEE SIGN UP SYSTEM ---
    signUpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMsg.style.display = 'none';
        successMsg.style.display = 'none';

        const email = document.getElementById('signUpEmail').value.trim();
        const password = signUpPassword.value;

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: { data: { role: 'trainee' } }
            });

            if (error) throw error;

            successMsg.innerText = "Registration complete! Wait for Admin approval before logging in.";
            successMsg.style.display = 'block';
            signUpForm.reset();
            
            // Force reset visibility state variables on complete
            if (toggleSignUpPassword) toggleSignUpPassword.checked = false;
            signUpPassword.type = 'password';
        } catch (error) {
            errorMsg.innerText = error.message;
            errorMsg.style.display = 'block';
        }
    });


    // --- SUBMIT COMPONENT: SINGLE GATEWAY SIGN IN HANDLER ---
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMsg.style.display = 'none';

        const email = document.getElementById('loginEmail').value.trim();
        const password = loginPassword.value;

        try {
            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
            if (authError) throw authError;

            // Database fetch: Check RBAC criteria status match
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('role, is_approved')
                .eq('id', authData.user.id)
                .single();

            if (profileError) throw profileError;

            // Security evaluation rule check
            if (!profile.is_approved) {
                errorMsg.innerText = "Access Denied: Your account is pending admin approval.";
                errorMsg.style.display = 'block';
                await supabase.auth.signOut();
                return;
            }

            // Direction routers
            if (profile.role === 'admin') {
                window.location.href = 'admin.html';
            } else if (profile.role === 'assessor') {
                window.location.href = 'assessor.html';
            } else if (profile.role === 'trainee') {
                window.location.href = 'trainee.html';
            }

        } catch (error) {
            errorMsg.innerText = error.message;
            errorMsg.style.display = 'block';
        }
    });
});