public class BifidCipher {

    private static final String BASE_ALPHABET = "ABCDEFGHIKLMNOPQRSTUVWXYZ";

    // Build 25-letter Polybius square from keyword (J -> I)
    public static String buildGrid(String keyword) {
        StringBuilder grid = new StringBuilder();
        boolean[] seen = new boolean[26];

        if (keyword != null) {
            String cleanKey = keyword.toUpperCase().replace('J', 'I');
            for (int i = 0; i < cleanKey.length(); i++) {
                char ch = cleanKey.charAt(i);
                if (ch >= 'A' && ch <= 'Z' && !seen[ch - 'A']) {
                    seen[ch - 'A'] = true;
                    grid.append(ch);
                }
            }
        }

        for (int i = 0; i < BASE_ALPHABET.length(); i++) {
            char ch = BASE_ALPHABET.charAt(i);
            if (!seen[ch - 'A']) {
                seen[ch - 'A'] = true;
                grid.append(ch);
            }
        }

        return grid.toString();
    }

    public static String encrypt(String text, String keyword, int period) {
        if (text == null || text.isEmpty()) return "";
        if (period <= 0) throw new IllegalArgumentException("Period must be greater than 0.");

        String grid = buildGrid(keyword);
        String cleanText = text.toUpperCase().replace('J', 'I');

        // Extract only A-Z letters for block grouping, keep positions of non-letters
        StringBuilder lettersOnly = new StringBuilder();
        for (int i = 0; i < cleanText.length(); i++) {
            char ch = cleanText.charAt(i);
            if (grid.indexOf(ch) != -1) {
                lettersOnly.append(ch);
            }
        }

        StringBuilder encryptedLetters = new StringBuilder();
        for (int start = 0; start < lettersOnly.length(); start += period) {
            int end = Math.min(start + period, lettersOnly.length());
            String block = lettersOnly.substring(start, end);
            encryptedLetters.append(encryptBlock(block, grid));
        }

        // Re-insert spaces/punctuation at their original positions
        StringBuilder finalResult = new StringBuilder();
        int letterIndex = 0;
        for (int i = 0; i < cleanText.length(); i++) {
            char ch = cleanText.charAt(i);
            if (grid.indexOf(ch) != -1) {
                finalResult.append(encryptedLetters.charAt(letterIndex++));
            } else {
                finalResult.append(ch);
            }
        }

        return finalResult.toString();
    }

    private static String encryptBlock(String block, String grid) {
        int len = block.length();
        int[] rows = new int[len];
        int[] cols = new int[len];

        for (int i = 0; i < len; i++) {
            int pos = grid.indexOf(block.charAt(i));
            rows[i] = pos / 5;
            cols[i] = pos % 5;
        }

        int[] combined = new int[len * 2];
        System.arraycopy(rows, 0, combined, 0, len);
        System.arraycopy(cols, 0, combined, len, len);

        StringBuilder out = new StringBuilder();
        for (int i = 0; i < combined.length; i += 2) {
            int pos = combined[i] * 5 + combined[i + 1];
            out.append(grid.charAt(pos));
        }
        return out.toString();
    }

    public static String decrypt(String cipherText, String keyword, int period) {
        if (cipherText == null || cipherText.isEmpty()) return "";
        if (period <= 0) throw new IllegalArgumentException("Period must be greater than 0.");

        String grid = buildGrid(keyword);
        String cleanText = cipherText.toUpperCase().replace('J', 'I');

        StringBuilder lettersOnly = new StringBuilder();
        for (int i = 0; i < cleanText.length(); i++) {
            char ch = cleanText.charAt(i);
            if (grid.indexOf(ch) != -1) {
                lettersOnly.append(ch);
            }
        }

        StringBuilder decryptedLetters = new StringBuilder();
        for (int start = 0; start < lettersOnly.length(); start += period) {
            int end = Math.min(start + period, lettersOnly.length());
            String block = lettersOnly.substring(start, end);
            decryptedLetters.append(decryptBlock(block, grid));
        }

        StringBuilder finalResult = new StringBuilder();
        int letterIndex = 0;
        for (int i = 0; i < cleanText.length(); i++) {
            char ch = cleanText.charAt(i);
            if (grid.indexOf(ch) != -1) {
                finalResult.append(decryptedLetters.charAt(letterIndex++));
            } else {
                finalResult.append(ch);
            }
        }

        return finalResult.toString();
    }

    private static String decryptBlock(String block, String grid) {
        int len = block.length();
        int[] combined = new int[len * 2];

        for (int i = 0; i < len; i++) {
            int pos = grid.indexOf(block.charAt(i));
            combined[i * 2] = pos / 5;
            combined[i * 2 + 1] = pos % 5;
        }

        StringBuilder out = new StringBuilder();
        for (int i = 0; i < len; i++) {
            int r = combined[i];
            int c = combined[len + i];
            out.append(grid.charAt(r * 5 + c));
        }
        return out.toString();
    }

    public static void main(String[] args) {
        String message = "HELLO WORLD";
        String keyword = "SECRET";
        int period = 5;

        String encrypted = encrypt(message, keyword, period);
        String decrypted = decrypt(encrypted, keyword, period);

        System.out.println("Grid     : " + buildGrid(keyword));
        System.out.println("Original : " + message);
        System.out.println("Encrypted: " + encrypted);
        System.out.println("Decrypted: " + decrypted);
    }
}