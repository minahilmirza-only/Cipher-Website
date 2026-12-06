import java.util.Scanner;

public class Hill {

    // mod that also works for negative numbers
    static int mod(int n, int m) {
        return ((n % m) + m) % m;
    }

    // matrix without one row and one column
    static int[][] getMinor(int[][] m, int row, int col) {
        int n = m.length;
        int[][] result = new int[n - 1][n - 1];
        int r = 0;

        for (int i = 0; i < n; i++) {
            if (i == row) continue;
            int c = 0;
            for (int j = 0; j < n; j++) {
                if (j == col) continue;
                result[r][c] = m[i][j];
                c++;
            }
            r++;
        }
        return result;
    }

    // determinant of a matrix of any size
    static int determinant(int[][] m) {
        int n = m.length;

        if (n == 1) {
            return m[0][0];
        }
        if (n == 2) {
            return m[0][0] * m[1][1] - m[0][1] * m[1][0];
        }

        int det = 0;
        for (int j = 0; j < n; j++) {
            int sign = (j % 2 == 0) ? 1 : -1;
            det += sign * m[0][j] * determinant(getMinor(m, 0, j));
        }
        return det;
    }

    // find x so that (a * x) % 26 = 1, returns -1 if there is none
    static int modInverse(int a) {
        a = mod(a, 26);
        for (int x = 1; x < 26; x++) {
            if ((a * x) % 26 == 1) {
                return x;
            }
        }
        return -1;
    }

    // inverse of the key matrix mod 26, returns null if key is not valid
    static int[][] inverseMatrix(int[][] m) {
        int n = m.length;
        int detInv = modInverse(mod(determinant(m), 26));

        if (detInv == -1) {
            return null;
        }

        int[][] inverse = new int[n][n];

        if (n == 1) {
            inverse[0][0] = detInv;
            return inverse;
        }

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                int sign = ((i + j) % 2 == 0) ? 1 : -1;
                int cofactor = sign * determinant(getMinor(m, i, j));
                inverse[j][i] = mod(cofactor * detInv, 26);
            }
        }
        return inverse;
    }

    // multiply the matrix with the text, one block at a time
    static String convert(String text, int[][] m) {
        int n = m.length;
        String result = "";

        for (int start = 0; start < text.length(); start += n) {
            for (int i = 0; i < n; i++) {
                int sum = 0;
                for (int j = 0; j < n; j++) {
                    sum += m[i][j] * (text.charAt(start + j) - 'A');
                }
                result += (char) (mod(sum, 26) + 'A');
            }
        }
        return result;
    }

    public static void main(String[] args) {

        Scanner input = new Scanner(System.in);

        System.out.print("Enter your text: ");
        String message = input.nextLine();

        System.out.print("Enter key: ");
        String keyText = input.nextLine();

        // keep only the letters of the message and make them capital
        String text = "";
        for (int i = 0; i < message.length(); i++) {
            char ch = message.charAt(i);

            if (ch >= 'a' && ch <= 'z') {
                text += (char) (ch - 'a' + 'A');
            }
            else if (ch >= 'A' && ch <= 'Z') {
                text += ch;
            }
        }

        if (text.length() == 0) {
            System.out.println("Please enter some letters in the message.");
            input.close();
            return;
        }

        // turn the key into numbers
        int[] numbers = new int[keyText.length()];
        int count = 0;

        if (keyText.matches(".*\\d.*")) {
            // key typed as numbers
            String[] parts = keyText.trim().split("[ ,]+");
            numbers = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                numbers[count] = mod(Integer.parseInt(parts[i]), 26);
                count++;
            }
        }
        else {
            // key typed as letters
            for (int i = 0; i < keyText.length(); i++) {
                char ch = Character.toUpperCase(keyText.charAt(i));
                if (ch >= 'A' && ch <= 'Z') {
                    numbers[count] = ch - 'A';
                    count++;
                }
            }
        }

        // matrix size, key length must be 4, 9, 16, 25 ...
        int size = (int) Math.round(Math.sqrt(count));

        if (count == 0 || size * size != count) {
            System.out.println("Key length must be a perfect square (4, 9, 16 ...).");
            input.close();
            return;
        }

        // fill the key matrix row by row
        int[][] key = new int[size][size];
        int index = 0;
        for (int i = 0; i < size; i++) {
            for (int j = 0; j < size; j++) {
                key[i][j] = numbers[index];
                index++;
            }
        }

        int[][] inverseKey = inverseMatrix(key);

        if (inverseKey == null) {
            System.out.println("This key cannot be used. Try another key.");
            input.close();
            return;
        }

        // add X at the end if the last block is not full
        while (text.length() % size != 0) {
            text += "X";
        }

        // Encryption
        String encrypted = convert(text, key);

        // Decryption
        String decrypted = convert(encrypted, inverseKey);

        System.out.println("Encrypted Message: " + encrypted);
        System.out.println("Decrypted Message: " + decrypted);

        input.close();
    }
}