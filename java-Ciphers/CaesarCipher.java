public class CaesarCipher {

    public static String encrypt(String text, int shift) {
        if (text == null) return "";
        StringBuilder result = new StringBuilder();
        int normalizedShift = ((shift % 26) + 26) % 26;

        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);

            if (ch >= 'A' && ch <= 'Z') {
                char encrypted = (char) (((ch - 'A' + normalizedShift) % 26) + 'A');
                result.append(encrypted);
            } else if (ch >= 'a' && ch <= 'z') {
                char encrypted = (char) (((ch - 'a' + normalizedShift) % 26) + 'a');
                result.append(encrypted);
            } else {
                result.append(ch);
            }
        }
        return result.toString();
    }

    public static String decrypt(String cipherText, int shift) {
        return encrypt(cipherText, -shift);
    }

    public static void main(String[] args) {
        String message = "Hello World! 123 @#";
        int shift = 3;

        String encrypted = encrypt(message, shift);
        String decrypted = decrypt(encrypted, shift);

        System.out.println("Original : " + message);
        System.out.println("Encrypted: " + encrypted);
        System.out.println("Decrypted: " + decrypted);
    }
}