public class AffineCipher {

    private static int gcd(int a, int b) {
        while (b != 0) {
            int temp = b;
            b = a % b;
            a = temp;
        }
        return Math.abs(a);
    }

    private static int mod26(int n) {
        return ((n % 26) + 26) % 26;
    }

    // Finds modular multiplicative inverse of 'a' modulo 26
    public static int modInverse26(int a) {
        int cleanA = mod26(a);
        if (gcd(cleanA, 26) != 1) {
            throw new IllegalArgumentException(
                "Invalid key 'a' (" + a + "): gcd(a, 26) must be 1 for decryption to exist."
            );
        }

        for (int x = 1; x < 26; x++) {
            if ((cleanA * x) % 26 == 1) {
                return x;
            }
        }
        throw new IllegalArgumentException("No modular inverse found for a = " + a);
    }

    public static String encrypt(String text, int a, int b) {
        if (text == null || text.isEmpty()) return "";
        // Ensure 'a' is valid so encryption and decryption are always invertible
        modInverse26(a);

        int cleanA = mod26(a);
        int cleanB = mod26(b);
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);

            if (ch >= 'A' && ch <= 'Z') {
                int x = ch - 'A';
                int y = (cleanA * x + cleanB) % 26;
                result.append((char) (y + 'A'));
            } else if (ch >= 'a' && ch <= 'z') {
                int x = ch - 'a';
                int y = (cleanA * x + cleanB) % 26;
                result.append((char) (y + 'a'));
            } else {
                result.append(ch);
            }
        }

        return result.toString();
    }

    public static String decrypt(String cipherText, int a, int b) {
        if (cipherText == null || cipherText.isEmpty()) return "";

        int cleanB = mod26(b);
        int aInv = modInverse26(a);
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < cipherText.length(); i++) {
            char ch = cipherText.charAt(i);

            if (ch >= 'A' && ch <= 'Z') {
                int y = ch - 'A';
                int x = mod26(aInv * (y - cleanB));
                result.append((char) (x + 'A'));
            } else if (ch >= 'a' && ch <= 'z') {
                int y = ch - 'a';
                int x = mod26(aInv * (y - cleanB));
                result.append((char) (x + 'a'));
            } else {
                result.append(ch);
            }
        }

        return result.toString();
    }

    public static void main(String[] args) {
        String message = "Affine Cipher! 123";
        int a = 5; // coprime with 26 (a^-1 mod 26 = 21)
        int b = 8;

        String encrypted = encrypt(message, a, b);
        String decrypted = decrypt(encrypted, a, b);

        System.out.println("Original : " + message);
        System.out.println("Encrypted: " + encrypted);
        System.out.println("Decrypted: " + decrypted);
    }
}