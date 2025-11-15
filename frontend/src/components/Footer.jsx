export default function Footer() {
    return (
        <footer className="bg-white border-t py-6 text-center text-gray-600 text-sm">
            <p>© {new Date().getFullYear()} Mini Udemy — All rights reserved.</p>
            <p className="mt-1 text-gray-500">Built with ❤️ as part of Labmentix Internship</p>
        </footer>
    );
}