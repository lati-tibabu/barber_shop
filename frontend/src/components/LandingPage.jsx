import React from 'react';

const LandingPage = ({ onLoginClick }) => {
    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-[#111618] dark:text-white transition-colors duration-300">
            {/* Navigation Bar */}
            <header className="sticky top-0 z-50 w-full border-b border-solid border-[#f0f3f4] dark:border-white/10 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md px-4 md:px-10 lg:px-40 py-3">
                <div className="flex items-center justify-between max-w-[1200px] mx-auto">
                    <div className="flex items-center gap-4 text-[#111618] dark:text-white">
                        <div className="size-8 text-primary">
                            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <g clipPath="url(#clip0_6_330)">
                                    <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd"></path>
                                </g>
                                <defs>
                                    <clipPath id="clip0_6_330"><rect fill="white" height="48" width="48"></rect></clipPath>
                                </defs>
                            </svg>
                        </div>
                        <h2 className="text-lg font-black leading-tight tracking-tight uppercase">Barbershop Tracker</h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="hidden md:block text-sm font-bold hover:text-primary transition-colors">How it works</button>
                        <button
                            onClick={onLoginClick}
                            className="flex min-w-[100px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-6 bg-primary text-white text-sm font-bold leading-normal tracking-[0.015em] hover:opacity-90 transition-all"
                        >
                            <span>Login</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">
                {/* Hero Section */}
                <section className="px-4 md:px-10 lg:px-40 py-10 md:py-20 flex justify-center">
                    <div className="max-w-[1200px] w-full">
                        <div className="flex flex-col gap-8 lg:gap-16 lg:flex-row items-center">
                            <div className="flex flex-col gap-6 lg:w-1/2">
                                <div className="flex flex-col gap-4">
                                    <span className="text-primary font-bold tracking-widest text-xs uppercase">The #1 Shop Management App</span>
                                    <h1 className="text-[#111618] dark:text-white text-5xl md:text-6xl font-black leading-[1.1] tracking-[-0.04em]">
                                        Master Your Chair with Precision.
                                    </h1>
                                    <p className="text-[#111618] dark:text-gray-400 text-lg md:text-xl font-normal leading-relaxed max-w-[500px]">
                                        The ultimate service and payment tracker designed for the modern barber. Track every cut, tip, and commission. <span className="text-primary font-bold">Even offline.</span>
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-4 pt-2">
                                    <button
                                        onClick={onLoginClick}
                                        className="flex min-w-[160px] cursor-pointer items-center justify-center rounded-lg h-14 px-8 bg-primary text-white text-base font-bold transition-all hover:scale-[1.02]"
                                    >
                                        Get Started
                                    </button>
                                    <button className="flex min-w-[160px] cursor-pointer items-center justify-center rounded-lg h-14 px-8 bg-[#f0f3f4] dark:bg-white/10 text-[#111618] dark:text-white text-base font-bold transition-all hover:bg-[#e2e8f0] dark:hover:bg-white/20">
                                        Setup Shop
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                                    <span className="material-symbols-outlined text-green-500 text-lg">check_circle</span>
                                    <span>No credit card required</span>
                                    <span className="mx-2">•</span>
                                    <span className="material-symbols-outlined text-green-500 text-lg">check_circle</span>
                                    <span>Free for solo barbers</span>
                                </div>
                            </div>
                            <div className="w-full lg:w-1/2">
                                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-8 border-white dark:border-background-dark bg-cover bg-center" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBdIlaEWtZk8B9LzrKWa8PDFrehb0iOTzi-YW4rowlyMSi8uyAQiQMM8cLLCAVApRnN2ROsmcTsHFTFxZF_gblO5eNE--lw7NfpNnyE7BIuBQC0UI2C-Y3pUIkR0AwZqpW4m-22V3UoGaqpO69fyqAabssIzmf55sU-Z-10znoVvw_ygHSu-HAKPRlXnBCic9fO1ArNdlmmDDllZ_Ub7dtZsvP8HdJK8bIgltXmNHO0qDChWoO5U-ZRnVDQ_BIeJPFAKvXaseO2wQ")' }}>
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#111618]/60 to-transparent"></div>
                                    <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                                        <div className="flex justify-between items-center text-white">
                                            <div>
                                                <p className="text-xs uppercase opacity-70">Today's Revenue</p>
                                                <p className="text-2xl font-black">$482.00</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs uppercase opacity-70">Services</p>
                                                <p className="text-2xl font-black">12</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Feature Section */}
                <section className="px-4 md:px-10 lg:px-40 py-20 bg-white dark:bg-black/20 flex justify-center">
                    <div className="max-w-[1200px] w-full flex flex-col gap-12">
                        <div className="flex flex-col gap-4 text-center items-center">
                            <h2 className="text-[#111618] dark:text-white text-3xl md:text-4xl font-black leading-tight max-w-[800px]">
                                Engineered for the Fast-Paced Shop
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-[700px]">
                                We built the tools so you can focus on the fade. Manage your chair or your entire team with precision and speed.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Feature 1 */}
                            <div className="group flex flex-col gap-4 rounded-2xl border border-[#dbe3e6] dark:border-white/10 bg-white dark:bg-background-dark p-8 hover:border-primary transition-all duration-300">
                                <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                    <span className="material-symbols-outlined text-3xl">cloud_off</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <h3 className="text-[#111618] dark:text-white text-xl font-bold">Offline-first</h3>
                                    <p className="text-[#617f89] dark:text-gray-400 text-sm leading-relaxed">
                                        Poor Wi-Fi in the shop? No problem. Record sales instantly; data syncs automatically when you're back online.
                                    </p>
                                </div>
                            </div>
                            {/* Feature 2 */}
                            <div className="group flex flex-col gap-4 rounded-2xl border border-[#dbe3e6] dark:border-white/10 bg-white dark:bg-background-dark p-8 hover:border-primary transition-all duration-300">
                                <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                    <span className="material-symbols-outlined text-3xl">bolt</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <h3 className="text-[#111618] dark:text-white text-xl font-bold">Fast entry</h3>
                                    <p className="text-[#617f89] dark:text-gray-400 text-sm leading-relaxed">
                                        Log a haircut or shave in just two taps. Designed for speed between clients so you never miss a record.
                                    </p>
                                </div>
                            </div>
                            {/* Feature 3 */}
                            <div className="group flex flex-col gap-4 rounded-2xl border border-[#dbe3e6] dark:border-white/10 bg-white dark:bg-background-dark p-8 hover:border-primary transition-all duration-300">
                                <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                    <span className="material-symbols-outlined text-3xl">analytics</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <h3 className="text-[#111618] dark:text-white text-xl font-bold">Weekly reports</h3>
                                    <p className="text-[#617f89] dark:text-gray-400 text-sm leading-relaxed">
                                        Get detailed revenue and service breakdowns sent directly to your inbox every Monday morning.
                                    </p>
                                </div>
                            </div>
                            {/* Feature 4 */}
                            <div className="group flex flex-col gap-4 rounded-2xl border border-[#dbe3e6] dark:border-white/10 bg-white dark:bg-background-dark p-8 hover:border-primary transition-all duration-300">
                                <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                    <span className="material-symbols-outlined text-3xl">group</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <h3 className="text-[#111618] dark:text-white text-xl font-bold">Multi-barber</h3>
                                    <p className="text-[#617f89] dark:text-gray-400 text-sm leading-relaxed">
                                        Owner dashboard to track commissions and performance across every chair in your shop.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="px-4 md:px-10 lg:px-40 py-20 flex justify-center">
                    <div className="max-w-[1200px] w-full bg-[#111618] dark:bg-primary/10 rounded-[2rem] p-8 md:p-20 text-center overflow-hidden relative">
                        <div className="absolute -top-24 -right-24 size-64 bg-primary/20 rounded-full blur-[100px]"></div>
                        <div className="absolute -bottom-24 -left-24 size-64 bg-primary/10 rounded-full blur-[100px]"></div>
                        <div className="relative z-10 flex flex-col items-center gap-8">
                            <h2 className="text-white text-4xl md:text-5xl font-black leading-tight max-w-[800px]">
                                Ready to professionalize your shop?
                            </h2>
                            <p className="text-gray-400 text-lg md:text-xl max-w-[600px]">
                                Join over 2,000+ barbers who have stopped using paper logs and started growing their business with data.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                                <button
                                    onClick={onLoginClick}
                                    className="flex min-w-[200px] cursor-pointer items-center justify-center rounded-lg h-14 px-8 bg-primary text-white text-lg font-bold hover:scale-[1.02] transition-transform"
                                >
                                    Get Started Free
                                </button>
                                <button className="flex min-w-[200px] cursor-pointer items-center justify-center rounded-lg h-14 px-8 bg-transparent border-2 border-white/20 text-white text-lg font-bold hover:bg-white/10 transition-colors">
                                    Contact Sales
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="px-4 md:px-10 lg:px-40 py-12 border-t border-[#f0f3f4] dark:border-white/10 flex justify-center bg-white dark:bg-background-dark">
                <div className="max-w-[1200px] w-full flex flex-col gap-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-2 text-[#111618] dark:text-white">
                            <div className="size-6 text-primary">
                                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                    <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fill-rule="evenodd"></path>
                                </svg>
                            </div>
                            <span className="font-black uppercase tracking-tight">Barbershop Tracker</span>
                        </div>
                        <div className="flex flex-wrap justify-center gap-8">
                            <a className="text-[#617f89] hover:text-primary transition-colors text-sm font-medium" href="#">Features</a>
                            <a className="text-[#617f89] hover:text-primary transition-colors text-sm font-medium" href="#">Pricing</a>
                            <a className="text-[#617f89] hover:text-primary transition-colors text-sm font-medium" href="#">Support</a>
                            <a className="text-[#617f89] hover:text-primary transition-colors text-sm font-medium" href="#">Privacy</a>
                        </div>
                        <div className="flex gap-4">
                            <a className="p-2 rounded-lg bg-[#f0f3f4] dark:bg-white/5 text-[#617f89] hover:bg-primary/10 hover:text-primary transition-all" href="#">
                                <span className="material-symbols-outlined">share</span>
                            </a>
                            <a className="p-2 rounded-lg bg-[#f0f3f4] dark:bg-white/5 text-[#617f89] hover:bg-primary/10 hover:text-primary transition-all" href="#">
                                <span className="material-symbols-outlined">mail</span>
                            </a>
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-[#f0f3f4] dark:border-white/5">
                        <p className="text-[#617f89] text-xs font-normal">© 2024 Barbershop Tracker. All rights reserved.</p>
                        <div className="flex gap-6">
                            <span className="text-[#617f89] text-xs">Built for barbers, by barbers.</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
